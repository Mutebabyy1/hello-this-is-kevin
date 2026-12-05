// Room persistence helpers shared by the action modules: load a room and its
// players, run the lazy world tick while collecting event/message writes,
// and save the mutated documents back.

import { asc, eq } from "drizzle-orm";
import type { Ctx } from "@hatch/space-sdk";
import * as schema from "./schema";
import { PERSONA_MAP } from "./content";
import { SEASON_MAX, SEASON_MIN, clamp, dayIndexOf, newPlayer, newWorld, stamp } from "./engine";
import { tick, type TickCtx } from "./tick";
import type { PlayerState, WorldState } from "./types";

export type DB = ReturnType<Ctx["db"]>;
export type RoomRow = typeof schema.rooms.$inferSelect;
export type PlayerRow = typeof schema.players.$inferSelect;

export interface Loaded {
  room: RoomRow;
  world: WorldState;
  me: PlayerRow;
  myState: PlayerState;
  players: PlayerRow[];
  states: Map<number, PlayerState>;
}

export function parseWorld(room: RoomRow): WorldState {
  const w = JSON.parse(room.world) as WorldState;
  // SEASON LENGTH LAW migration: worlds created before the anchor existed
  // derived their season from the room length under the old 7–14 law.
  // Re-anchor WITHOUT renumbering: the season the world is currently in
  // keeps its number and its true start day (computed under the old law),
  // and its length becomes the room length clamped into 14–30 — at least
  // the days already elapsed in it. An in-progress 7-day season is thereby
  // EXTENDED to a legal length, never ended early and never restarted.
  const wrec = w as unknown as Record<string, unknown>;
  if (wrec.seasonNo === undefined || wrec.seasonStartDay === undefined || wrec.seasonLen === undefined) {
    const day = dayIndexOf(w.clockMin);
    const oldLen = Math.max(1, room.seasonLength || 7);
    const oldSeason = Math.floor((day - 1) / oldLen) + 1;
    const oldStart = (oldSeason - 1) * oldLen + 1;
    const elapsed = day - oldStart + 1;
    w.seasonNo = oldSeason;
    w.seasonStartDay = oldStart;
    w.seasonLen = Math.max(clamp(room.seasonLength, SEASON_MIN, SEASON_MAX), elapsed);
  }
  // Hydrate fields added after a room was created (unification port): fill
  // missing keys from a fresh template without touching live values.
  const tpl = newWorld() as unknown as Record<string, unknown>;
  const rec = w as unknown as Record<string, unknown>;
  for (const k of Object.keys(tpl)) if (rec[k] === undefined) rec[k] = tpl[k];
  for (const key of Object.keys(PERSONA_MAP)) {
    if (!w.pool[key]) w.pool[key] = { busyBy: null, busyUntil: 0, cooldownUntil: 0, grudge: 0, workedCount: 0 };
  }
  for (const c of Object.values(w.corps)) {
    if (c.earningsDay === undefined) c.earningsDay = 99;
    if (c.flipped === undefined) c.flipped = false;
  }
  return w;
}
export function parseState(p: PlayerRow): PlayerState {
  const s = JSON.parse(p.state) as PlayerState;
  const tpl = newPlayer(s.profile) as unknown as Record<string, unknown>;
  const rec = s as unknown as Record<string, unknown>;
  for (const k of Object.keys(tpl)) if (rec[k] === undefined) rec[k] = tpl[k];
  return s;
}

async function nextSeq(db: DB, room: RoomRow): Promise<number> {
  const seq = room.eventSeq + 1;
  await db.update(schema.rooms).set({ eventSeq: seq }).where(eq(schema.rooms.id, room.id));
  room.eventSeq = seq;
  return seq;
}

export async function postEvent(db: DB, room: RoomRow, world: WorldState, kind: string, text: string, data: Record<string, unknown> = {}, actorId?: number, gameLabel?: string) {
  const seq = await nextSeq(db, room);
  await db.insert(schema.events).values({
    roomId: room.id, seq, kind, actorId: actorId ?? null, text,
    data: JSON.stringify(data), gameLabel: gameLabel ?? stamp(world.clockMin),
  });
}

export async function postMessage(db: DB, room: RoomRow, thread: string, senderName: string, body: string, senderId?: number | null) {
  const seq = await nextSeq(db, room);
  await db.insert(schema.messages).values({
    roomId: room.id, seq, thread, senderId: senderId ?? null, senderName, body, reactions: "{}",
  });
}

export async function loadRoom(db: DB, code: string): Promise<{ room: RoomRow; players: PlayerRow[] } | null> {
  const rows = await db.select().from(schema.rooms).where(eq(schema.rooms.code, code.toUpperCase())).limit(1);
  const room = rows[0]; if (!room) return null;
  // SEASON LENGTH LAW: a stored room length outside 14–30 is a pre-law
  // value; clamp it on load so every surface and the next season's length
  // agree (saveAll persists the corrected value on the next write).
  room.seasonLength = clamp(room.seasonLength, SEASON_MIN, SEASON_MAX);
  const players = await db.select().from(schema.players).where(eq(schema.players.roomId, room.id)).orderBy(asc(schema.players.id));
  return { room, players };
}

export async function loadAuthed(db: DB, code: string, token: string): Promise<Loaded | null> {
  const found = await loadRoom(db, code);
  if (!found) return null;
  const me = found.players.find((p) => p.token === token && p.removed === 0);
  if (!me) return null;
  const states = new Map<number, PlayerState>();
  for (const p of found.players) states.set(p.id, parseState(p));
  return { room: found.room, world: parseWorld(found.room), me, myState: states.get(me.id)!, players: found.players, states };
}

export async function runTick(db: DB, L: { room: RoomRow; world: WorldState; players: PlayerRow[]; states: Map<number, PlayerState> }) {
  const pendingEvents: { kind: string; text: string; data?: Record<string, unknown>; actorId?: number; gameLabel: string }[] = [];
  const pendingMsgs: { thread: string; senderName: string; body: string; senderId?: number | null }[] = [];
  const tc: TickCtx = {
    world: L.world, seasonLength: clamp(L.room.seasonLength, SEASON_MIN, SEASON_MAX), phase: L.room.phase, pace: L.room.pace,
    players: L.players.filter((p) => p.removed === 0).map((p) => ({ id: p.id, state: L.states.get(p.id)! })),
    // The stamp is captured at GENERATION time, not posting time. A catch-up
    // tick can cross several day boundaries in one request; stamping every
    // batched event with the final clock made same-timestamp wire items
    // quote different figures (two RIVAL FLOOR posts, one stamp, two board
    // numbers — witnessed in URG7A's Season-2 rollover batch).
    ev: (kind, text, data, actorId) => { pendingEvents.push({ kind, text, data, actorId, gameLabel: stamp(L.world.clockMin) }); },
    msg: (thread, senderName, body, senderId) => { pendingMsgs.push({ thread, senderName, body, senderId }); },
  };
  tick(tc);
  for (const e of pendingEvents) await postEvent(db, L.room, L.world, e.kind, e.text, e.data ?? {}, e.actorId, e.gameLabel);
  for (const m of pendingMsgs) await postMessage(db, L.room, m.thread, m.senderName, m.body, m.senderId ?? null);
}

export async function saveAll(db: DB, L: { room: RoomRow; world: WorldState; players: PlayerRow[]; states: Map<number, PlayerState> }) {
  await db.update(schema.rooms).set({ world: JSON.stringify(L.world), phase: L.room.phase, pace: L.room.pace, seasonLength: L.room.seasonLength, hostPlayerId: L.room.hostPlayerId }).where(eq(schema.rooms.id, L.room.id));
  for (const p of L.players) {
    const st = L.states.get(p.id); if (!st) continue;
    await db.update(schema.players).set({ state: JSON.stringify(st) }).where(eq(schema.players.id, p.id));
  }
}

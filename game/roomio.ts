// Room persistence helpers shared by the action modules: load a room and its
// players, run the lazy world tick while collecting event/message writes,
// and save the mutated documents back.
//
// Every load and every save passes through the internal validation/repair
// layer in heal.ts. Repairs are persisted with the documents they guard in
// one batch, so all operators in a shared room observe the same healed
// authoritative state. A healthy document is not rewritten.

import { asc, desc, eq, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import type { Ctx } from "@hatch/space-sdk";
import * as schema from "./schema";
import { SEASON_MAX, SEASON_MIN, clamp, stamp } from "./engine";
import {
  documentUnchanged, healRoomDocuments,
  type HealedRoom, type PlayerLike, type RepairRecord, type RoomLike,
} from "./heal";
import { tick, type TickCtx } from "./tick";
import type { PlayerState, WorldState } from "./types";

export type DB = ReturnType<Ctx["db"]>;
export type RoomRow = typeof schema.rooms.$inferSelect;
export type PlayerRow = typeof schema.players.$inferSelect;

// Per-room serialization. Every room action is a load → tick → mutate →
// save cycle over shared JSON documents; two operators acting at the same
// instant must never interleave that cycle, or the later save overwrites
// the earlier one's money/state (witnessed in Wave 4 crash testing:
// parallel transfers created and destroyed money, parallel joins broke
// the 4-operator cap, parallel chat duplicated sequence numbers). The
// standalone host also serializes globally, but the game does not rely on
// its host for this: each room code gets its own queue here, so different
// rooms still run in parallel and one room's operators take turns.
const roomQueues = new Map<string, Promise<unknown>>();
export function withRoomLock<T>(code: string, fn: () => Promise<T>): Promise<T> {
  const key = code.trim().toUpperCase();
  const prev = roomQueues.get(key) ?? Promise.resolve();
  const run = prev.then(fn, fn);
  const settled = run.then(
    () => { if (roomQueues.get(key) === settled) roomQueues.delete(key); },
    () => { if (roomQueues.get(key) === settled) roomQueues.delete(key); },
  );
  roomQueues.set(key, settled);
  return run;
}

export interface Loaded {
  room: RoomRow;
  world: WorldState;
  me: PlayerRow;
  myState: PlayerState;
  players: PlayerRow[];
  states: Map<number, PlayerState>;
  knownPlayerIds?: ReadonlySet<number>;
  activeMembershipIds?: ReadonlySet<number>;
}

interface RowSnapshot {
  room: { code: string; hostPlayerId: number | null; phase: string; pace: number; seasonLength: number; eventSeq: number; world: unknown };
  players: Map<number, { isHost: number; removed: number; lastSeenSeq: number; lastSeenAt: Date; joinedAt: Date; state: unknown }>;
}

function snapshot(room: RoomRow, players: PlayerRow[]): RowSnapshot {
  return {
    room: {
      code: room.code, hostPlayerId: room.hostPlayerId, phase: room.phase, pace: room.pace,
      seasonLength: room.seasonLength, eventSeq: room.eventSeq, world: room.world,
    },
    players: new Map(players.map((p) => [p.id, {
      isHost: p.isHost, removed: p.removed, lastSeenSeq: p.lastSeenSeq,
      lastSeenAt: p.lastSeenAt, joinedAt: p.joinedAt, state: p.state,
    }])),
  };
}

async function logRepairs(db: DB, roomId: number, records: RepairRecord[]) {
  if (records.length === 0) return;
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await db.select().from(schema.repairLog)
      .where(sql`${schema.repairLog.roomId} = ${roomId} AND ${schema.repairLog.createdAt} > ${since.getTime()}`);
    const seen = new Set(recent.map((r) => `${r.scope}|${r.playerId ?? ""}|${r.path}|${r.code}`));
    const fresh = records.filter((r) => !seen.has(`${r.scope}|${r.playerId ?? ""}|${r.path}|${r.code}`));
    if (fresh.length === 0) return;
    const statements: BatchItem<"sqlite">[] = fresh.slice(0, 200).map((r) =>
      db.insert(schema.repairLog).values({
        roomId, playerId: r.playerId ?? null, scope: r.scope, path: r.path, code: r.code,
      }));
    const [first, ...rest] = statements;
    if (first) await db.batch([first, ...rest]);
  } catch (err) {
    // Diagnostics must never break gameplay.
    console.error("[repair-log] insert failed", err instanceof Error ? err.message : "unknown");
  }
}

// Persist healed documents and any membership-row normalization in one
// batch. Documents that are semantically unchanged keep their stored bytes.
async function persistHealed(
  db: DB,
  room: RoomRow,
  players: PlayerRow[],
  healed: HealedRoom,
  before: RowSnapshot,
  opts: { forceRoomFields?: boolean } = {},
): Promise<void> {
  const statements: BatchItem<"sqlite">[] = [];
  // saveAll snapshots after the caller has already mutated row fields
  // (host phase changes), so it forces the room fields into the batch;
  // the load path snapshots stored rows and writes only on real change.
  const roomFieldsChanged = opts.forceRoomFields === true
    || room.code !== before.room.code
    || room.hostPlayerId !== before.room.hostPlayerId
    || room.phase !== before.room.phase
    || room.pace !== before.room.pace
    || room.seasonLength !== before.room.seasonLength
    || room.eventSeq !== before.room.eventSeq;
  const worldChanged = healed.world !== null && !documentUnchanged(before.room.world, healed.world);
  if (roomFieldsChanged || worldChanged) {
    statements.push(db.update(schema.rooms).set({
      code: room.code,
      hostPlayerId: room.hostPlayerId,
      phase: room.phase as RoomRow["phase"],
      pace: room.pace,
      seasonLength: room.seasonLength,
      eventSeq: room.eventSeq,
      ...(worldChanged && healed.world ? { world: JSON.stringify(healed.world) } : {}),
    }).where(eq(schema.rooms.id, room.id)));
    if (worldChanged && healed.world) room.world = JSON.stringify(healed.world);
  }
  for (const p of players) {
    const prev = before.players.get(p.id);
    if (!prev) continue;
    const state = healed.states.get(p.id);
    const stateChanged = state !== undefined && !documentUnchanged(prev.state, state);
    const rowChanged = p.isHost !== prev.isHost || p.removed !== prev.removed
      || p.lastSeenSeq !== prev.lastSeenSeq
      || p.lastSeenAt.getTime() !== prev.lastSeenAt.getTime()
      || p.joinedAt.getTime() !== prev.joinedAt.getTime();
    if (!rowChanged && !stateChanged) continue;
    statements.push(db.update(schema.players).set({
      isHost: p.isHost,
      removed: p.removed,
      lastSeenSeq: p.lastSeenSeq,
      lastSeenAt: p.lastSeenAt,
      joinedAt: p.joinedAt,
      ...(stateChanged && state ? { state: JSON.stringify(state) } : {}),
    }).where(eq(schema.players.id, p.id)));
    if (stateChanged && state) p.state = JSON.stringify(state);
  }
  const [first, ...rest] = statements;
  if (first) await db.batch([first, ...rest]);
  await logRepairs(db, room.id, [...healed.repairs, ...healed.unrepairable]);
}

async function maxSeq(db: DB, roomId: number): Promise<number> {
  const [events, messages] = await Promise.all([
    db.select({ seq: schema.events.seq }).from(schema.events)
      .where(eq(schema.events.roomId, roomId)).orderBy(desc(schema.events.seq)).limit(1),
    db.select({ seq: schema.messages.seq }).from(schema.messages)
      .where(eq(schema.messages.roomId, roomId)).orderBy(desc(schema.messages.seq)).limit(1),
  ]);
  return Math.max(events[0]?.seq ?? 0, messages[0]?.seq ?? 0);
}

async function loadRaw(db: DB, code: string): Promise<{ room: RoomRow; players: PlayerRow[] } | null> {
  const wanted = code.trim().toUpperCase();
  const rows = await db.select().from(schema.rooms)
    .where(sql`upper(trim(${schema.rooms.code})) = ${wanted}`).limit(1);
  const room = rows[0];
  if (!room) return null;
  const players = await db.select().from(schema.players)
    .where(eq(schema.players.roomId, room.id)).orderBy(asc(schema.players.id));
  return { room, players };
}

async function healAndPersist(
  db: DB,
  room: RoomRow,
  players: PlayerRow[],
  opts: { strict: boolean },
): Promise<HealedRoom> {
  const before = snapshot(room, players);
  const healed = healRoomDocuments(
    room as unknown as RoomLike,
    players as unknown as PlayerLike[],
    { now: Date.now(), maxSeq: await maxSeq(db, room.id) },
  );
  try {
    await persistHealed(db, room, players, healed, before);
  } catch (err) {
    if (opts.strict) throw err;
    // A failed repair write degrades to in-memory healed state for this
    // request; the next load retries. Gameplay never freezes on it.
    console.error("[repair] persist failed", err instanceof Error ? err.message : "unknown");
  }
  return healed;
}

export interface LoadedRoom {
  room: RoomRow;
  players: PlayerRow[];
  world: WorldState;
  states: Map<number, PlayerState>;
  activeMembershipCount: number;
  knownPlayerIds: ReadonlySet<number>;
  activeMembershipIds: ReadonlySet<number>;
}

export async function loadRoom(db: DB, code: string): Promise<LoadedRoom | null> {
  const found = await loadRaw(db, code);
  if (!found) return null;
  const healed = await healAndPersist(db, found.room, found.players, { strict: false });
  if (!healed.world) return null;
  return {
    room: found.room,
    players: healed.healthyPlayers as unknown as PlayerRow[],
    world: healed.world,
    states: healed.states,
    activeMembershipCount: healed.activeMembershipCount,
    knownPlayerIds: new Set(found.players.map((p) => p.id)),
    activeMembershipIds: new Set(found.players.filter((p) => p.removed === 0).map((p) => p.id)),
  };
}

export async function loadAuthed(db: DB, code: string, token: string): Promise<Loaded | null> {
  const found = await loadRaw(db, code);
  if (!found) return null;
  // Authenticate the membership row before any repair write is triggered.
  const candidate = found.players.find((p) => p.token === token && p.removed === 0);
  if (!candidate) return null;
  const healed = await healAndPersist(db, found.room, found.players, { strict: false });
  if (!healed.world) return null;
  const players = healed.healthyPlayers as unknown as PlayerRow[];
  const me = players.find((p) => p.id === candidate.id && p.removed === 0);
  const myState = me ? healed.states.get(me.id) : undefined;
  if (!me || !myState) return null;
  return {
    room: found.room, world: healed.world, me, myState, players, states: healed.states,
    knownPlayerIds: new Set(found.players.map((p) => p.id)),
    activeMembershipIds: new Set(found.players.filter((p) => p.removed === 0).map((p) => p.id)),
  };
}

// Sequence numbers are allocated by the database in one atomic increment,
// never read-modify-written from memory: even if two writers somehow race
// outside the room lock, they can never be handed the same seq.
async function allocSeqs(db: DB, room: RoomRow, count: number): Promise<number> {
  const rows = await db.update(schema.rooms)
    .set({ eventSeq: sql`${schema.rooms.eventSeq} + ${count}` })
    .where(eq(schema.rooms.id, room.id))
    .returning({ eventSeq: schema.rooms.eventSeq });
  const end = rows[0]?.eventSeq;
  if (typeof end !== "number") throw new Error("Room sequence allocation failed.");
  room.eventSeq = Math.max(room.eventSeq, end);
  return end - count + 1; // first seq of the allocated block
}

async function nextSeq(db: DB, room: RoomRow): Promise<number> {
  return allocSeqs(db, room, 1);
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

export async function runTick(db: DB, L: { room: RoomRow; world: WorldState; players: PlayerRow[]; states: Map<number, PlayerState> }) {
  const pendingEvents: { kind: string; text: string; data?: Record<string, unknown>; actorId?: number; gameLabel: string }[] = [];
  const pendingMsgs: { thread: string; senderName: string; body: string; senderId?: number | null }[] = [];
  const tc: TickCtx = {
    world: L.world, seasonLength: clamp(L.room.seasonLength, SEASON_MIN, SEASON_MAX), phase: L.room.phase, pace: L.room.pace,
    players: L.players.filter((p) => p.removed === 0 && L.states.has(p.id)).map((p) => ({ id: p.id, state: L.states.get(p.id)! })),
    // The stamp is captured at GENERATION time, not posting time. A catch-up
    // tick can cross several day boundaries in one request; stamping every
    // batched event with the final clock made same-timestamp wire items
    // quote different figures (two RIVAL FLOOR posts, one stamp, two board
    // numbers — witnessed in URG7A's Season-2 rollover batch).
    ev: (kind, text, data, actorId) => { pendingEvents.push({ kind, text, data, actorId, gameLabel: stamp(L.world.clockMin) }); },
    msg: (thread, senderName, body, senderId) => { pendingMsgs.push({ thread, senderName, body, senderId }); },
  };
  tick(tc);
  // One sequence-block allocation + one batched insert for the whole tick
  // batch, instead of two sequential round-trips per event/message. A
  // catch-up tick crossing several days can generate dozens of items;
  // posting them one by one was the slowest part of a long-absence poll.
  const total = pendingEvents.length + pendingMsgs.length;
  if (total === 0) return;
  let seq = await allocSeqs(db, L.room, total);
  const statements: BatchItem<"sqlite">[] = [];
  for (const e of pendingEvents) {
    statements.push(db.insert(schema.events).values({
      roomId: L.room.id, seq: seq++, kind: e.kind, actorId: e.actorId ?? null, text: e.text,
      data: JSON.stringify(e.data ?? {}), gameLabel: e.gameLabel,
    }));
  }
  for (const m of pendingMsgs) {
    statements.push(db.insert(schema.messages).values({
      roomId: L.room.id, seq: seq++, thread: m.thread, senderId: m.senderId ?? null,
      senderName: m.senderName, body: m.body, reactions: "{}",
    }));
  }
  const [first, ...rest] = statements;
  if (first) await db.batch([first, ...rest]);
}

// Save = validate/repair first, then one atomic batch for every document
// that actually changed. A document that became unknowable in memory
// (non-finite core money/clock) is not persisted over its last stored
// state; the rest of the room still saves.
export async function saveAll(db: DB, L: {
  room: RoomRow; world: WorldState; players: PlayerRow[]; states: Map<number, PlayerState>;
  knownPlayerIds?: ReadonlySet<number>; activeMembershipIds?: ReadonlySet<number>;
}) {
  const before = snapshot(L.room, L.players);
  const roomLike: RoomLike = { ...(L.room as unknown as RoomLike), world: L.world };
  const playerLikes: PlayerLike[] = L.players.map((p) => ({
    ...(p as unknown as PlayerLike),
    state: L.states.get(p.id) ?? p.state,
  }));
  const healed = healRoomDocuments(roomLike, playerLikes, {
    now: Date.now(), knownPlayerIds: L.knownPlayerIds, activeMembershipIds: L.activeMembershipIds,
  });
  // Copy healed row fields back onto the caller's rows.
  L.room.code = roomLike.code;
  L.room.hostPlayerId = roomLike.hostPlayerId;
  L.room.phase = roomLike.phase as RoomRow["phase"];
  L.room.pace = roomLike.pace;
  L.room.seasonLength = roomLike.seasonLength;
  L.room.eventSeq = Math.max(L.room.eventSeq, roomLike.eventSeq);
  const likeById = new Map(playerLikes.map((p) => [p.id, p]));
  for (const p of L.players) {
    const like = likeById.get(p.id);
    if (!like) continue;
    p.isHost = like.isHost;
    p.removed = like.removed;
    p.lastSeenSeq = like.lastSeenSeq;
    p.lastSeenAt = like.lastSeenAt;
    p.joinedAt = like.joinedAt;
  }
  if (healed.world) L.world = healed.world;
  const healthyIds = new Set(healed.healthyPlayers.map((p) => p.id));
  L.players = L.players.filter((p) => healthyIds.has(p.id));
  L.states = healed.states;
  await persistHealed(db, L.room, L.players, healed, before, { forceRoomFields: true });
}

// Server actions for Hello, This Is Kevin — Multiplayer.
// One shared world per room (max 4 players), lazily ticked from real time.
// Room lifecycle + state snapshot live here; every gameplay verb lives in
// act.ts behind one discriminated `act` action.

import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { privileged } from "@space/privileged";
import { and, asc, desc, eq, gt } from "drizzle-orm";
import * as schema from "./schema";
import { BANKS, BLOCS, CORPS, COWORKERS, DIALOGUE_LINES, HOMETOWNS, JURISDICTIONS, LIFESTYLE, PERSONA_COUNT, PERSONA_MAP, SCRIPTS_OF_DAY, STICKY_NOTES } from "./content";
import {
clamp, dateLabel, dayIndexOf, emoRead, floorClimate, genQueue, isWeekend, netWorth, newPlayer, newWorld,
payoutMult, quotaFor, quotaToday, seasonDayOf, seasonOf, timeLabel,
} from "./engine";
import { loadAuthed, loadRoom, postEvent, postMessage, runTick, saveAll, withRoomLock, type DB } from "./roomio";
import { safeJsonRecord } from "./heal";
import { gameActions, personaFor } from "./act";
import type { Profile } from "./types";

// Static snapshot metadata (banks/personas/scripts/…) is ~72% of every
// 2.5s poll payload and never changes within a build. The client caches it
// and sends this version back; the server then omits the block entirely.
const META_VERSION = "mp-1.4.1";

function roomCode(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = ""; for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
function newToken(): string {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// --- Owner stats (private player counter) ---------------------------------
// The password lives ONLY in the STATS_PASSWORD environment variable: it is
// never stored in code, the database, or the client bundle, and the value
// itself never enters action code — the host-side privileged functions in
// privileged.ts answer "is one configured?" and "does this attempt match?"
// When the variable is unset the feature is disabled entirely and callers
// see the same "disabled" result the standalone host turns into a 404.

// Epoch ms of the most recent local midnight in America/New_York.
function nyMidnightMs(nowMs: number): number {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(nowMs));
  const dp = Object.fromEntries(dateParts.map((p) => [p.type, p.value]));
  const y = Number(dp.year), m = Number(dp.month), d = Number(dp.day);
  // Probe the zone offset at UTC midnight of that local date, then step to
  // the UTC instant that is local midnight; iterate so DST edges settle.
  let guess = Date.UTC(y, m - 1, d);
  for (let i = 0; i < 3; i++) {
    const localParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(guess));
    const lp = Object.fromEntries(localParts.map((p) => [p.type, p.value]));
    const asUTC = Date.UTC(Number(lp.year), Number(lp.month) - 1, Number(lp.day),
      Number(lp.hour) % 24, Number(lp.minute), Number(lp.second));
    guess += Date.UTC(y, m - 1, d) - asUTC;
  }
  return guess;
}

const statsResponse = z.object({
  status: z.enum(["ok", "disabled", "wrong"]),
  totalOperators: z.number().optional(),
  totalRooms: z.number().optional(),
  newToday: z.number().optional(),
  newLast7Days: z.number().optional(),
  activeLast24h: z.number().optional(),
  pulledAt: z.string().optional(),
});

// SP lineage registry, adapted: SP keyed one-redemption per device; the
// server has no device identity, so an import keys on the code's hash and
// the first-timer bonus keys on the operator identity (name+hometown+bank).
async function hashKey(prefix: string, material: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(material));
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}:${hex}`;
}
async function claimLineage(db: DB, key: string): Promise<boolean> {
  // Atomic claim: insert-or-ignore on the primary key, so two simultaneous
  // redemptions of the same code/identity can never both win (the old
  // select-then-insert let both racers see "unclaimed").
  const inserted = await db.insert(schema.lineage)
    .values({ key, claimedAt: Date.now() })
    .onConflictDoNothing({ target: schema.lineage.key })
    .returning({ key: schema.lineage.key });
  return inserted.length > 0;
}

export function decodeSpSave(code: string): Record<string, unknown> | null {
  try {
    if (!code.startsWith("KEVIN1.")) return null;
    const raw = decodeURIComponent(escape(atob(code.slice(7))));
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed.day !== "number") return null;
    return parsed;
  } catch { return null; }
}

// KEVIN1 codes are unsigned (the SP edition is client-side), so an import
// can never be trusted at face value: anyone can paste a code claiming a
// million dollars, and the name/town/bank inside the code are just as
// forgeable — varying them mints a "new identity" per alt operator, who
// can then transfer the seeded balance to a main operator and be removed,
// repeatably. A per-identity claim therefore cannot bound the total
// minted; only the cap can. The cap is fresh-start parity: $250 starting
// balance + the $1,000 first-timer bonus a brand-new operator gets. An
// imported veteran keeps identity, tier (clamped), and lifetime earnings
// (capped), but never more cash than starting fresh — so a forged code
// buys exactly nothing a fresh alt doesn't already get, and the alt-cycle
// mint is closed. (Verified by exploit test: at the old $25,000 cap, three
// forged alts moved $74,997 to a main operator in one sitting.)
export const IMPORT_BALANCE_CAP = 1250;
export const IMPORT_EARNED_CAP = 250000;
function seedFromSp(p: ReturnType<typeof newPlayer>, sp: Record<string, unknown>) {
  const num = (v: unknown, d: number) => (typeof v === "number" && isFinite(v) ? v : d);
  p.balance = Math.min(IMPORT_BALANCE_CAP, Math.max(50, Math.round(num(sp.balance, p.balance))));
  p.stats.earned = Math.min(IMPORT_EARNED_CAP, Math.max(0, Math.round(num(sp.totalEarned, 0))));
  p.heat = clamp(num(sp.heat, p.heat), 0, 100);
  const day = num(sp.day, 1);
  p.tier = clamp(1 + Math.floor((day - 1) / 3), 1, 8);
  const prof = (sp.profile ?? sp.settings ?? sp) as Record<string, unknown>;
  const name = prof.name ?? prof.opName ?? sp.name;
  if (typeof name === "string" && name.trim()) p.profile.name = name.slice(0, 40);
  const bankId = prof.bankId ?? sp.bankId;
  if (typeof bankId === "string" && BANKS.some((b) => b.id === bankId)) p.profile.bankId = bankId;
  const town = prof.hometown ?? sp.hometown;
  if (typeof town === "string" && town.trim()) p.profile.hometown = town.slice(0, 60);
}


async function lineageClaimed(db: DB, key: string): Promise<boolean> {
  const rows = await db.select({ key: schema.lineage.key }).from(schema.lineage).where(eq(schema.lineage.key, key)).limit(1);
  return rows.length > 0;
}

async function claimImport(db: DB, code: string, sp: Record<string, unknown>, fallback: Profile): Promise<void> {
  const prof = (sp.profile ?? sp.settings ?? sp) as Record<string, unknown>;
  const pick = (v: unknown, fb: string) => (typeof v === "string" && v.trim() ? v : fb);
  // Identity fields missing from the code fall back to the join-form
  // profile, so identity-less codes don't all collide on one empty key.
  const name = pick(prof.name ?? prof.opName ?? sp.name, fallback.name);
  const town = pick(prof.hometown ?? sp.hometown, fallback.hometown);
  const bank = pick(prof.bankId ?? sp.bankId, fallback.bankId);
  const key = await hashKey("imp", code);
  const idKey = await hashKey("impid", `${name}|${town}|${bank}`.toLowerCase());
  // Pre-check both claims before burning either: the old order claimed the
  // code hash first, so an identity conflict permanently burned a code
  // that was never redeemed. The atomic claimLineage below still decides
  // true races (create-vs-join across rooms).
  if (await lineageClaimed(db, key)) throw new Error("That KEVIN1 code was already redeemed — SP's one-redemption lineage rule. A save can only cross over once.");
  if (await lineageClaimed(db, idKey)) throw new Error("That operator already crossed over once — one KEVIN1 import per operator identity. Start fresh, or import a different save.");
  if (!(await claimLineage(db, key))) throw new Error("That KEVIN1 code was already redeemed — SP's one-redemption lineage rule. A save can only cross over once.");
  if (!(await claimLineage(db, idKey))) throw new Error("That operator already crossed over once — one KEVIN1 import per operator identity. Start fresh, or import a different save.");
}

const profileSchema = z.object({
  name: z.string().trim().min(1).max(40),
  gender: z.string().max(20).default("Male"),
  skin: z.string().max(12).default("#d69a63"),
  bankId: z.enum(["chime", "chase", "wells", "bofa", "capone", "cashapp", "navyfed", "sofi"]).default("chime"),
  hometown: z.string().trim().min(1).max(60).default("Connellsville, PA"),
});

// Chime's Day-1 cushion lands for operators who START on Day 1 too — the
// rollover grant alone meant Season 1 never paid it (and never clawed it).
function grantChimeCushion(st: ReturnType<typeof newPlayer>, world: ReturnType<typeof newWorld>) {
  const day = dayIndexOf(world.clockMin);
  const season = seasonOf(world, day);
  if (st.profile.bankId === "chime" && seasonDayOf(world, day) === 1 && st.chimeCushionSeason !== season) {
    st.chimeCushionSeason = season;
    st.balance += 25;
  }
}

export const Actions = {
  createRoom: defineAction({
    description: "Creates a new multiplayer room and returns its join code and the host's player token.",
    request: z.object({
      profile: profileSchema,
      pace: z.number().min(0.25).max(4).default(1),
      // SEASON LENGTH LAW: minimum 14 days, maximum 30 — never the old 7.
      seasonLength: z.number().int().min(14).max(30).default(14),
      importCode: z.string().max(200000).optional(),
    }),
    response: z.object({ code: z.string(), playerId: z.number(), token: z.string() }),
    async handler(ctx, args) {
      // Room creation takes the global queue: code allocation and the
      // one-redemption lineage claim must not race another creation.
      return withRoomLock("__create__", async () => {
      const db = ctx.db<typeof schema>();
      let code = roomCode();
      for (let i = 0; i < 8; i++) {
        const exists = await db.select().from(schema.rooms).where(eq(schema.rooms.code, code)).limit(1);
        if (!exists[0]) break; code = roomCode();
      }
      const world = newWorld(args.seasonLength);
      const st = newPlayer(args.profile as Profile);
      // Validate and claim the import BEFORE inserting the room: a bad or
      // already-redeemed code used to orphan a playerless room row (and
      // inflate the owner's room count) on every failed attempt.
      if (args.importCode?.trim()) {
        const sp = decodeSpSave(args.importCode.trim());
        if (!sp) throw new Error("That KEVIN1 code couldn't be read — make sure the whole code was pasted, or clear the field to start fresh.");
        await claimImport(db, args.importCode.trim(), sp, args.profile as Profile);
        seedFromSp(st, sp);
      } else {
        const key = await hashKey("bonus", `${st.profile.name}|${st.profile.hometown}|${st.profile.bankId}`.toLowerCase());
        if (await claimLineage(db, key)) st.balance += 1000; // SP first-timer bonus, once per operator identity
      }
      const inserted = await db.insert(schema.rooms).values({
        code, phase: "lobby", pace: args.pace, seasonLength: args.seasonLength, world: JSON.stringify(world), eventSeq: 0,
      }).returning({ id: schema.rooms.id });
      const roomId = inserted[0]!.id;
      grantChimeCushion(st, world);
      const tk = newToken();
      const prow = await db.insert(schema.players).values({
        roomId, token: tk, isHost: 1, state: JSON.stringify(st),
      }).returning({ id: schema.players.id });
      const pid = prow[0]!.id;
      await db.update(schema.rooms).set({ hostPlayerId: pid }).where(eq(schema.rooms.id, roomId));
      world.bailRotation = [pid];
      await db.update(schema.rooms).set({ world: JSON.stringify(world) }).where(eq(schema.rooms.id, roomId));
      const roomRows = await db.select().from(schema.rooms).where(eq(schema.rooms.id, roomId)).limit(1);
      const playerRows = await db.select().from(schema.players).where(eq(schema.players.roomId, roomId));
      if (roomRows[0]) {
        await saveAll(db, { room: roomRows[0], world, players: playerRows, states: new Map([[pid, st]]) });
      }
      ctx.invalidateQueries();
      return { code, playerId: pid, token: tk };
      });
    },
  }),

  joinRoom: defineAction({
    description: "Joins an existing room by code (max 4 players) and returns the new player's token.",
    request: z.object({
      code: z.string().trim().min(4).max(8),
      profile: profileSchema,
      importCode: z.string().max(200000).optional(),
    }),
    response: z.object({ code: z.string(), playerId: z.number(), token: z.string() }),
    async handler(ctx, args) {
      return withRoomLock(args.code, async () => {
      const db = ctx.db<typeof schema>();
      const found = await loadRoom(db, args.code);
      if (!found) throw new Error("Room not found — check the code.");
      if (found.room.phase === "ended") throw new Error("That season has ended — the Trophy Wall keeps the receipts.");
      if (found.activeMembershipCount >= 4) throw new Error("That room is full — 4 operators max per world.");
      const st = newPlayer(args.profile as Profile);
      if (args.importCode?.trim()) {
        const sp = decodeSpSave(args.importCode.trim());
        if (!sp) throw new Error("That KEVIN1 code couldn't be read — make sure the whole code was pasted, or clear the field to start fresh.");
        await claimImport(db, args.importCode.trim(), sp, args.profile as Profile);
        seedFromSp(st, sp);
      } else {
        const key = await hashKey("bonus", `${st.profile.name}|${st.profile.hometown}|${st.profile.bankId}`.toLowerCase());
        if (await claimLineage(db, key)) st.balance += 1000; // SP first-timer bonus, once per operator identity
      }
      const world = found.world;
      const day = dayIndexOf(world.clockMin);
      // A joiner's first judged day is their first FULL day: the partial
      // join day is never quota-judged (lastDayProcessed starts past it).
      st.lastDayProcessed = day + 1;
      grantChimeCushion(st, world);
      const tk = newToken();
      const prow = await db.insert(schema.players).values({
        roomId: found.room.id, token: tk, isHost: 0, state: JSON.stringify(st),
      }).returning({ id: schema.players.id });
      const pid = prow[0]!.id;
      genQueue(world, st, pid, day);
      await db.update(schema.players).set({ state: JSON.stringify(st) }).where(eq(schema.players.id, pid));
      world.bailRotation = [...new Set([...world.bailRotation, pid])];
      await db.update(schema.rooms).set({ world: JSON.stringify(world) }).where(eq(schema.rooms.id, found.room.id));
      const roomRow = { ...found.room, world: JSON.stringify(world) };
      await postEvent(db, roomRow, world, "system", `📞 ${st.profile.name} just clocked in — a new operator joins the floor.`, {}, pid);
      await postMessage(db, roomRow, "group", "Salvatore 'Sal' Romano", `Fresh meat: ${st.profile.name}. Show them the ropes or show them the door, I don't care which.`);
      found.room.eventSeq = roomRow.eventSeq;
      const newRows = await db.select().from(schema.players).where(eq(schema.players.id, pid)).limit(1);
      if (newRows[0]) {
        const states = new Map(found.states);
        states.set(pid, st);
        await saveAll(db, {
          room: found.room, world, players: [...found.players, newRows[0]], states,
          knownPlayerIds: new Set([...found.knownPlayerIds, pid]),
          activeMembershipIds: new Set([...found.activeMembershipIds, pid]),
        });
      }
      ctx.invalidateQueries();
      return { code: found.room.code, playerId: pid, token: tk };
      });
    },
  }),

  getState: defineAction({
    description: "Returns the full room snapshot for one player: shared world, own operator state, the news wire, chat, and a while-you-were-gone catch-up.",
    request: z.object({ code: z.string().min(4).max(8), token: z.string().min(8).max(80), haveMetaVersion: z.string().max(40).optional() }),
    response: z.object({ snap: z.any() }),
    async handler(ctx, args) {
      return withRoomLock(args.code, async () => {
      const db = ctx.db<typeof schema>();
      const L = await loadAuthed(db, args.code, args.token);
      if (!L) throw new Error("Session not found — rejoin the room.");
      await runTick(db, L);
      // Same guard as withRoom: the tick's events/messages are already
      // posted; persist the world now so a later failure can't re-run it.
      await saveAll(db, L);
      const world = L.world; const me = L.myState;
      const day = dayIndexOf(world.clockMin);
      const awayMs = Date.now() - L.me.lastSeenAt.getTime();
      const awayEvents = awayMs > 10 * 60 * 1000
        ? await db.select().from(schema.events).where(and(eq(schema.events.roomId, L.room.id), gt(schema.events.seq, L.me.lastSeenSeq))).orderBy(asc(schema.events.seq)).limit(40)
        : [];
      const news = await db.select().from(schema.events).where(eq(schema.events.roomId, L.room.id)).orderBy(desc(schema.events.seq), desc(schema.events.id)).limit(60);
      const msgs = await db.select().from(schema.messages).where(eq(schema.messages.roomId, L.room.id)).orderBy(desc(schema.messages.seq), desc(schema.messages.id)).limit(200);
      L.me.lastSeenSeq = L.room.eventSeq;
      L.me.lastSeenAt = new Date();
      await db.update(schema.players).set({ lastSeenSeq: L.me.lastSeenSeq, lastSeenAt: L.me.lastSeenAt }).where(eq(schema.players.id, L.me.id));
      // No second saveAll: the tick was already persisted above and the
      // snapshot build mutates nothing else. The old second save re-ran
      // full document validation + a batch write on every poll.
      const playersPub = L.players.filter((p) => p.removed === 0 && L.states.has(p.id)).map((p) => {
        const s = L.states.get(p.id)!;
        return {
          id: p.id, name: s.profile.name, isHost: p.isHost === 1, status: s.status, tier: s.tier,
          todayEarned: Math.round(s.todayEarned), netWorth: netWorth(world, s), titles: s.titles,
          blocId: s.blocId, online: Date.now() - p.lastSeenAt.getTime() < 90_000, captures: s.captures,
          hometown: s.profile.hometown, fedCase: Math.round(s.fedCase), centerStage: s.center.stage,
          coinSym: s.coinSym, stanceToMe: me.stance[`p:${p.id}`] ?? 0,
          holdsMyCoin: me.coinSym ? Math.round((s.portfolio[me.coinSym]?.qty ?? 0) * 100) / 100 : 0,
        };
      });
      const myThreads = new Set<string>(["group", `sal:${L.me.id}`, `mom:${L.me.id}`, `sys:${L.me.id}`, `bug:${L.me.id}`]);
      for (const p of L.players) myThreads.add(`dm:${Math.min(L.me.id, p.id)}:${Math.max(L.me.id, p.id)}`);
      for (const c of COWORKERS) myThreads.add(`npc:${L.me.id}:${c.id}`);
      const chat = msgs.filter((m) => myThreads.has(m.thread)).reverse().map((m) => ({
        id: m.id, seq: m.seq, thread: m.thread, senderId: m.senderId, senderName: m.senderName, body: m.body,
        reactions: safeJsonRecord(m.reactions) as Record<string, string[]>,
      }));
      const snap = {
        room: { code: L.room.code, phase: L.room.phase, pace: L.room.pace, seasonLength: L.room.seasonLength, hostId: L.room.hostPlayerId },
        world: {
          clockMin: world.clockMin, day, season: seasonOf(world, day), seasonDay: seasonDayOf(world, day), seasonLen: world.seasonLen,
          dateLabel: dateLabel(day), timeLabel: timeLabel(world.clockMin), weekend: isWeekend(day),
          fedPressure: Math.round(world.fedPressure), floorRep: Math.round(world.floorRep), journalist: Math.round(world.journalist),
          market: world.market, corps: world.corps, blacklist: world.blacklist, plans: world.plans,
          script: { options: world.scriptOptions, winner: world.scriptWinner, votes: world.scriptVotes, live: world.scriptLive ?? -1 },
          tableGoal: world.tableGoal, insurancePool: world.insurancePool, insuranceMembers: world.insuranceMembers,
          safehouse: { fund: world.safehouseFund, level: world.safehouseLevel }, bailRotation: world.bailRotation,
          bets: world.bets, plaques: world.plaques, legacyCards: world.legacyCards, syndicate: world.syndicate,
          services: world.services, bounties: world.bounties, auction: world.auction, raid: world.raid, huddle: world.huddle,
          draft: world.draft, pot: world.pot, coworkers: world.coworkers, informantKnown: world.informantKnownBy.includes(L.me.id),
          informantFed: world.informantFed, seq: L.room.eventSeq,
          weather: { id: world.weather.id, label: world.weather.label, icon: ({ clear: "☀️", rain: "🌧", storm: "⛈", heat: "🥵", cold: "🥶", snow: "❄️" } as Record<string, string>)[world.weather.id] ?? "🌤" }, salMood: world.salMood, stickyNote: STICKY_NOTES[world.stickyIdx % STICKY_NOTES.length] ?? "",
          challenge: world.challenge, contracts: world.contracts, favors: world.favors,
          rival: { name: world.rivalName, netWorth: Math.round(world.rivalNetWorth), sal: world.rivalSal },
          agentName: world.agentName, startedAtMs: world.startedAtMs, leadVote: world.leadVote,
          moods: {
            coworkers: Object.fromEntries(COWORKERS.map((c) => [c.id, emoRead(world, c.id)])),
            sal: emoRead(world, "sal"),
            climate: floorClimate(world, COWORKERS.map((c) => c.id)),
            personas: Object.fromEntries(Object.keys(me.regulars).map((k) => [k, emoRead(world, k)])),
          },
        },
        me: {
          id: L.me.id, isHost: L.me.isHost === 1, state: me, netWorth: netWorth(world, me), quota: quotaToday(world, me.tier), quotaBase: quotaFor(me.tier), payoutMult: payoutMult(me.tier),
          callView: (() => {
            const call = me.activeCall; if (!call) return null;
            const persona = personaFor(call.personaKey);
            const beat = persona?.beats[call.beat];
            return {
              name: call.name, kind: call.kind, trust: Math.round(call.trust), susp: Math.round(call.susp),
              winTrust: persona?.winTrust ?? 70, log: call.log,
              beatText: beat?.v ?? null, choices: beat?.choices.map((c) => c.t) ?? [],
              sting: call.sting, duoWith: call.duoWith ?? null,
              recoverAvailable: call.susp >= 75 && !call.recoverUsed,
              bestChoice: me.utils.includes("leadscan") && beat ? beat.choices.reduce((bi, c, i) => ((c.tr - c.su) > (beat.choices[bi]!.tr - beat.choices[bi]!.su) ? i : bi), 0) : -1,
            };
          })(),
        },
        players: playersPub,
        news: news.reverse().map((e) => ({ id: e.id, seq: e.seq, kind: e.kind, actorId: e.actorId, text: e.text, label: e.gameLabel, data: safeJsonRecord(e.data) })),
        catchup: awayEvents.map((e) => ({ seq: e.seq, text: e.text, label: e.gameLabel })),
        chat,
        metaVersion: META_VERSION,
        meta: args.haveMetaVersion === META_VERSION ? null : {
          banks: BANKS, hometowns: HOMETOWNS, blocs: BLOCS, coworkers: COWORKERS, jurisdictions: JURISDICTIONS, lifestyle: LIFESTYLE,
          corps: CORPS.map((c) => ({ id: c.id, name: c.name, stockSym: c.stockSym, stages: c.stages, basePay: c.basePay })),
          personas: Object.values(PERSONA_MAP).map((p) => ({ key: p.key, label: p.label, name: p.name, vertical: p.vertical, hint: p.hint, payout: p.payout, sting: !!p.sting, rare: !!p.rare })),
          scripts: SCRIPTS_OF_DAY, counts: { personas: PERSONA_COUNT, lines: DIALOGUE_LINES },
        },
      };
      return { snap };
      });
    },
  }),

  getCounts: defineAction({
    description: "Returns the game's static content counts (personas and dialogue lines) for the lobby footer.",
    request: z.object({}),
    response: z.object({ personas: z.number(), lines: z.number() }),
    async handler() {
      return { personas: PERSONA_COUNT, lines: DIALOGUE_LINES };
    },
  }),

  exportSave: defineAction({
    description: "Exports the player's operator as a KEVIN1 code, readable by the SP edition and by this edition's import (one redemption per code).",
    request: z.object({ code: z.string().min(4).max(8), token: z.string().min(8).max(80) }),
    response: z.object({ code: z.string() }),
    async handler(ctx, args) {
      return withRoomLock(args.code, async () => {
      const db = ctx.db<typeof schema>();
      const L = await loadAuthed(db, args.code, args.token);
      if (!L) throw new Error("Session not found — rejoin the room.");
      const me = L.myState;
      const day = dayIndexOf(L.world.clockMin);
      const payload = {
        day, balance: Math.round(me.balance), totalEarned: Math.round(me.stats.earned), heat: Math.round(me.heat),
        profile: { name: me.profile.name, bankId: me.profile.bankId, hometown: me.profile.hometown },
      };
      const raw = JSON.stringify(payload);
      const code = "KEVIN1." + btoa(unescape(encodeURIComponent(raw)));
      return { code };
      });
    },
  }),

  getStats: defineAction({
    description: "Owner-only player counter: checks a password against the STATS_PASSWORD environment variable and returns aggregate operator/room counts only (no names, codes, or personal data). Disabled when the variable is unset.",
    request: z.object({ password: z.string().max(200) }),
    response: statsResponse,
    privileged: [privileged.statsPasswordStatus, privileged.checkStatsPassword],
    async handler(ctx, args): Promise<z.infer<typeof statsResponse>> {
      const { configured } = await ctx.executePrivileged(privileged.statsPasswordStatus, {});
      if (!configured) return { status: "disabled" };
      const { ok } = await ctx.executePrivileged(privileged.checkStatsPassword, { password: args.password });
      if (!ok) return { status: "wrong" };
      const db = ctx.db<typeof schema>();
      const now = Date.now();
      const todayStart = nyMidnightMs(now);
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      const dayAgo = now - 24 * 60 * 60 * 1000;
      // Counts come from the game's own saved rows: players.joinedAt is the
      // operator's creation instant (stamped on every create/join since the
      // first schema), players.lastSeenAt is refreshed on every state poll,
      // rooms.createdAt is the room's creation instant. Removed (kicked)
      // operators still count toward "ever created" — they were created.
      const playerRows = await db.select({ joinedAt: schema.players.joinedAt, lastSeenAt: schema.players.lastSeenAt }).from(schema.players);
      const roomRows = await db.select({ id: schema.rooms.id }).from(schema.rooms);
      let newToday = 0, newLast7Days = 0, activeLast24h = 0;
      for (const p of playerRows) {
        const joined = p.joinedAt.getTime();
        if (joined >= todayStart) newToday++;
        if (joined >= weekAgo) newLast7Days++;
        if (p.lastSeenAt.getTime() >= dayAgo) activeLast24h++;
      }
      const pulledAt = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", dateStyle: "full", timeStyle: "medium",
      }).format(new Date(now));
      return {
        status: "ok",
        totalOperators: playerRows.length,
        totalRooms: roomRows.length,
        newToday, newLast7Days, activeLast24h,
        pulledAt,
      };
    },
  }),

  completeTutorial: defineAction({
    description: "Marks the optional tutorial complete for this operator and grants the one-time starter bundle ($250 cash + one stocked burner). Server-tracked per operator: the first completion grants, every replay returns granted:false and changes nothing.",
    request: z.object({ code: z.string().min(4).max(8), token: z.string().min(8).max(80) }),
    response: z.object({ granted: z.boolean(), tutorialDone: z.boolean(), balance: z.number(), burnerStock: z.number() }),
    async handler(ctx, args) {
      return withRoomLock(args.code, async () => {
      const db = ctx.db<typeof schema>();
      const L = await loadAuthed(db, args.code, args.token);
      if (!L) throw new Error("Session not found — rejoin the room.");
      const me = L.myState;
      if (me.tutorialDone) {
        return { granted: false, tutorialDone: true, balance: Math.round(me.balance), burnerStock: me.burnerStock ?? 0 };
      }
      me.tutorialDone = true;
      me.balance += 250;
      me.burnerStock = (me.burnerStock ?? 0) + 1;
      await saveAll(db, L);
      await postMessage(db, L.room, `sys:${L.me.id}`, "Salvatore 'Sal' Romano", "Training's done. Starter bundle's on your desk: $250 and a stocked burner — spend it from the Basement when the heat needs somewhere to go. Don't spend it all in one place. Actually do. That's the job.");
      ctx.invalidateQueries();
      return { granted: true, tutorialDone: true, balance: Math.round(me.balance), burnerStock: me.burnerStock };
      });
    },
  }),

  ...gameActions,
} satisfies ActionsModule;

// Internal state validation and repair.
//
// This module is deliberately not player-facing. It runs on the
// authoritative server documents when a room is loaded and again before
// those documents are saved. The rules are conservative:
//   * a healthy document is not mutated at all;
//   * numeric strings and other unambiguous type drift are normalized;
//   * bounded meters are clamped to the bounds the game itself enforces;
//   * references to entities that no longer exist are removed or cleared;
//   * missing fields from older state shapes are backfilled;
//   * a document whose core identity/progress cannot be known (truncated
//     JSON, no operator name, no finite balance, no world clock) is isolated
//     instead of being replaced with invented progress.
// Repairs are deterministic and idempotent: healing a healed document is a
// no-op. The returned repair records contain only scope/path/code so the
// internal log never stores player values.

import {
  BANKS, BLOCS, CENTER_PIECES, CHALLENGE_POOL, CONTRACT_POOL, CORPS, CORP_MAP,
  COWORKERS, CRYPTOS, FAVOR_POOL, JURISDICTIONS, LIFESTYLE, PERSONA_MAP,
  RINGTONES, SCRIPTS_OF_DAY, SKILL_DEFS, STICKY_NOTES, UPGRADE_DEFS, UTIL_APPS, WEATHERS,
} from "./content";
import { DAY_MIN, SEASON_MAX, SEASON_MIN, clamp, dayIndexOf, newPlayer, seasonOf } from "./engine";
import { SP_QUICK } from "./personas_sp";
import type { PlayerState, Profile, WorldState } from "./types";

export type RepairScope = "room" | "world" | "player" | "membership";
export interface RepairRecord {
  scope: RepairScope;
  playerId?: number;
  path: string;
  code: string;
}

type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);
const has = (o: Rec, k: string) => Object.prototype.hasOwnProperty.call(o, k);

class Healer {
  readonly repairs: RepairRecord[] = [];
  private seen = new Set<string>();
  constructor(private scope: RepairScope, private playerId?: number) {}
  add(path: string, code: string) {
    const key = `${this.scope}|${this.playerId ?? ""}|${path}|${code}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.repairs.push({ scope: this.scope, playerId: this.playerId, path, code });
  }
  absorb(other: Healer) {
    for (const r of other.repairs) {
      const key = `${r.scope}|${r.playerId ?? ""}|${r.path}|${r.code}`;
      if (!this.seen.has(key)) { this.seen.add(key); this.repairs.push(r); }
    }
  }
}

function parseNumber(v: unknown): number | undefined {
  if (typeof v === "number") return Number.isNaN(v) ? undefined : v;
  if (typeof v === "string") {
    const t = v.trim();
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return undefined;
    const n = Number(t);
    return Number.isNaN(n) ? undefined : n;
  }
  return undefined;
}

interface NumOpts {
  fallback?: number;
  min?: number;
  max?: number;
  int?: boolean;
  code?: string;
}

// Normalize one numeric field in place. Returns undefined only when the
// value is unknowable and no fallback was supplied (core fields).
function numField(h: Healer, o: Rec, key: string, path: string, opts: NumOpts = {}): number | undefined {
  const code = opts.code ?? "number";
  if (!has(o, key) || o[key] === undefined) {
    if (opts.fallback === undefined) return undefined;
    o[key] = opts.fallback;
    h.add(path, `${code}-missing`);
    return opts.fallback;
  }
  const raw = o[key];
  let n = parseNumber(raw);
  if (n === undefined) {
    if (opts.fallback === undefined) return undefined;
    o[key] = opts.fallback;
    h.add(path, `${code}-invalid`);
    return opts.fallback;
  }
  if (typeof raw === "string") h.add(path, `${code}-string`);
  if (!Number.isFinite(n)) {
    if (n > 0 && opts.max !== undefined) n = opts.max;
    else if (n < 0 && opts.min !== undefined) n = opts.min;
    else if (opts.fallback !== undefined) n = opts.fallback;
    else return undefined;
    h.add(path, `${code}-nonfinite`);
  }
  if (opts.int) {
    const t = Math.trunc(n);
    if (t !== n) { n = t; h.add(path, `${code}-fractional`); }
  }
  const lo = opts.min ?? -Infinity;
  const hi = opts.max ?? Infinity;
  const c = clamp(n, lo, hi);
  if (c !== n) { n = c; h.add(path, `${code}-range`); }
  if (o[key] !== n) o[key] = n;
  return n;
}

function boolField(h: Healer, o: Rec, key: string, path: string, fallback: boolean): boolean {
  if (!has(o, key) || o[key] === undefined) {
    o[key] = fallback; h.add(path, "boolean-missing"); return fallback;
  }
  const raw = o[key];
  if (typeof raw === "boolean") return raw;
  let v: boolean | undefined;
  if (raw === 1 || raw === "1" || raw === "true") v = true;
  else if (raw === 0 || raw === "0" || raw === "false") v = false;
  if (v === undefined) v = fallback;
  o[key] = v; h.add(path, "boolean-type");
  return v;
}

interface StrOpts { fallback?: string; max?: number; nonempty?: boolean }
function strField(h: Healer, o: Rec, key: string, path: string, opts: StrOpts = {}): string | undefined {
  if (!has(o, key) || o[key] === undefined) {
    if (opts.fallback === undefined) return undefined;
    o[key] = opts.fallback; h.add(path, "string-missing"); return opts.fallback;
  }
  const raw = o[key];
  let s: string | undefined;
  if (typeof raw === "string") s = raw;
  else if (typeof raw === "number" && Number.isFinite(raw)) { s = String(raw); h.add(path, "string-type"); }
  else if (typeof raw === "boolean") { s = String(raw); h.add(path, "string-type"); }
  if (s === undefined || (opts.nonempty && s.trim() === "")) {
    if (opts.fallback === undefined) return undefined;
    s = opts.fallback; h.add(path, "string-invalid");
  }
  if (opts.max !== undefined && s.length > opts.max) { s = s.slice(0, opts.max); h.add(path, "string-length"); }
  if (o[key] !== s) o[key] = s;
  return s;
}

function enumField<T extends string>(h: Healer, o: Rec, key: string, path: string, allowed: readonly T[], fallback: T): T {
  const raw = o[key];
  if (typeof raw === "string" && (allowed as readonly string[]).includes(raw)) return raw as T;
  o[key] = fallback;
  h.add(path, has(o, key) && raw !== undefined ? "enum-invalid" : "enum-missing");
  return fallback;
}

function arrayField(h: Healer, o: Rec, key: string, path: string): unknown[] {
  const raw = o[key];
  if (Array.isArray(raw)) return raw;
  const arr: unknown[] = [];
  o[key] = arr;
  h.add(path, has(o, key) && raw !== undefined ? "array-invalid" : "array-missing");
  return arr;
}

function recField(h: Healer, o: Rec, key: string, path: string): Rec {
  const raw = o[key];
  if (isRec(raw)) return raw;
  const rec: Rec = {};
  o[key] = rec;
  h.add(path, has(o, key) && raw !== undefined ? "object-invalid" : "object-missing");
  return rec;
}

// Replace an array only when the cleaned version actually differs, so a
// healthy array keeps its identity and bytes.
function setArray(h: Healer, o: Rec, key: string, path: string, next: unknown[], code: string) {
  const cur = o[key];
  if (Array.isArray(cur) && cur.length === next.length && cur.every((v, i) => v === next[i])) return;
  o[key] = next;
  h.add(path, code);
}

function cleanStringArray(
  h: Healer, o: Rec, key: string, path: string,
  opts: { valid?: ReadonlySet<string>; dedupe?: boolean; cap?: number; keepLast?: boolean } = {},
): string[] {
  const raw = arrayField(h, o, key, path);
  let next = raw.filter((v): v is string => typeof v === "string" && (!opts.valid || opts.valid.has(v)));
  if (opts.dedupe) next = [...new Set(next)];
  if (opts.cap !== undefined && next.length > opts.cap) next = opts.keepLast ? next.slice(-opts.cap) : next.slice(0, opts.cap);
  setArray(h, o, key, path, next, "array-cleaned");
  return o[key] as string[];
}

function cleanIdArray(
  h: Healer, o: Rec, key: string, path: string,
  opts: { valid?: ReadonlySet<number>; dedupe?: boolean } = {},
): number[] {
  const raw = arrayField(h, o, key, path);
  const next: number[] = [];
  for (const v of raw) {
    const n = parseNumber(v);
    if (n === undefined || !Number.isFinite(n)) continue;
    const id = Math.trunc(n);
    if (id <= 0) continue;
    if (opts.valid && !opts.valid.has(id)) continue;
    if (opts.dedupe && next.includes(id)) continue;
    next.push(id);
  }
  setArray(h, o, key, path, next, "references-cleaned");
  return o[key] as number[];
}

function deleteKey(h: Healer, o: Rec, key: string, path: string, code: string) {
  if (!has(o, key)) return;
  delete o[key];
  h.add(path, code);
}

const COWORKER_IDS = new Set(COWORKERS.map((c) => c.id));
const BLOC_IDS = new Set(BLOCS.map((b) => b.id));
const BANK_IDS = new Set(BANKS.map((b) => b.id));
const LIFESTYLE_IDS = new Set(LIFESTYLE.map((l) => l.id));
const CENTER_PIECE_IDS = new Set(Object.keys(CENTER_PIECES));
const SKILL_IDS = new Set(SKILL_DEFS.map((s) => s.id));
const UPGRADE_IDS = new Set(UPGRADE_DEFS.map((s) => s.id));
const UTIL_IDS = new Set(UTIL_APPS.map((s) => s.id));
const RINGTONE_IDS = new Set(RINGTONES.map((r) => r.id));
const JURISDICTION_IDS = ["caymans", "panama", "dubai", "okafor"] as const;
const EMOTIONS = new Set(["joy", "pride", "affection", "hope", "loneliness", "sadness", "fear", "anger", "embarrassment", "envy", "calm"]);
// Personas defined in act.ts rather than the shared pool. Their scripts have
// two beats each; keeping the beat count here avoids a circular import.
const SPECIAL_PERSONAS: Record<string, { name: string; kind: string; beats: number }> = {
  journalist: { name: "June Park", kind: "Journalist", beats: 2 },
  voss: { name: "Special Agent Dana Reyes", kind: "Federal", beats: 2 },
};
const personaBeats = (key: string): number | undefined =>
  PERSONA_MAP[key]?.beats.length ?? SPECIAL_PERSONAS[key]?.beats;
const personaName = (key: string): string | undefined =>
  PERSONA_MAP[key]?.name ?? SPECIAL_PERSONAS[key]?.name;
const personaKind = (key: string): string | undefined =>
  PERSONA_MAP[key]?.vertical ?? SPECIAL_PERSONAS[key]?.kind;

export interface HealContext {
  now: number;
  roomSeasonLength: number;
  playerIds: ReadonlySet<number>;
  activePlayerIds: ReadonlySet<number>;
  playerNames?: ReadonlyMap<number, string>;
}

function canonicalMarket(): Rec {
  const market: Rec = {};
  for (const c of CRYPTOS) {
    market[c.sym] = { sym: c.sym, name: c.name, kind: "crypto", price: c.price, open: c.price, high: c.price, low: c.price, history: [c.price], vol: c.vol, drift: 0 };
  }
  for (const corp of CORPS) {
    market[corp.stockSym] = { sym: corp.stockSym, name: corp.name, kind: "stock", price: 75, open: 75, high: 75, low: 75, history: [75], vol: 0.02, drift: 0 };
  }
  return market;
}
function canonicalCorps(): Rec {
  const corps: Rec = {};
  for (const c of CORPS) corps[c.id] = { id: c.id, security: 25, hardenedDays: 0, lastHitDay: 0, stockSym: c.stockSym, earningsDay: 2, flipped: false };
  return corps;
}
function canonicalPool(): Rec {
  const pool: Rec = {};
  for (const key of Object.keys(PERSONA_MAP)) pool[key] = { busyBy: null, busyUntil: 0, cooldownUntil: 0, grudge: 0, workedCount: 0 };
  return pool;
}
function canonicalCoworkers(): Rec {
  const out: Rec = {};
  for (const c of COWORKERS) out[c.id] = { todayEarned: 0, seasonEarned: 0, rate: c.skill * 12, mood: "working" };
  return out;
}

function healMarket(h: Healer, w: Rec, ctx: HealContext) {
  const market = recField(h, w, "market", "world.market");
  const canonical = canonicalMarket();
  for (const [sym, tpl] of Object.entries(canonical)) {
    if (!isRec(market[sym])) { market[sym] = tpl; h.add(`world.market.${sym}`, "asset-missing"); }
  }
  for (const [sym, raw] of Object.entries(market)) {
    const path = `world.market.${sym}`;
    if (!isRec(raw)) { delete market[sym]; h.add(path, "asset-invalid"); continue; }
    const tpl = isRec(canonical[sym]) ? canonical[sym] : undefined;
    if (raw.sym !== sym) { raw.sym = sym; h.add(`${path}.sym`, "asset-symbol"); }
    strField(h, raw, "name", `${path}.name`, { fallback: tpl && typeof tpl.name === "string" ? tpl.name : sym, nonempty: true });
    if (tpl) {
      if (raw.kind !== tpl.kind) { raw.kind = tpl.kind; h.add(`${path}.kind`, "asset-kind"); }
    } else {
      enumField(h, raw, "kind", `${path}.kind`, ["crypto", "stock", "coin"] as const, "coin");
    }
    const basePrice = tpl && typeof tpl.price === "number" ? tpl.price : 1;
    const price = numField(h, raw, "price", `${path}.price`, { fallback: basePrice, min: 0.01, code: "price" })!;
    const open = numField(h, raw, "open", `${path}.open`, { fallback: price, min: 0.01, code: "price" })!;
    const high = numField(h, raw, "high", `${path}.high`, { fallback: Math.max(price, open), min: Math.max(price, open), code: "price" })!;
    void high;
    numField(h, raw, "low", `${path}.low`, { fallback: Math.min(price, open), min: 0.01, max: Math.min(price, open), code: "price" });
    const histRaw = arrayField(h, raw, "history", `${path}.history`);
    let hist = histRaw.map((v) => parseNumber(v)).filter((v): v is number => v !== undefined && Number.isFinite(v) && v > 0);
    if (hist.length === 0) hist = [price];
    if (hist.length > 48) hist = hist.slice(-48);
    setArray(h, raw, "history", `${path}.history`, hist, "history-cleaned");
    numField(h, raw, "vol", `${path}.vol`, { fallback: tpl && typeof tpl.vol === "number" ? tpl.vol : 0.02, min: 0, max: 1, code: "volatility" });
    numField(h, raw, "drift", `${path}.drift`, { fallback: 0, min: -1, max: 1, code: "drift" });
    if (has(raw, "hype")) numField(h, raw, "hype", `${path}.hype`, { fallback: 40, min: 0, max: 100, code: "hype" });
    if (has(raw, "hypeDay")) numField(h, raw, "hypeDay", `${path}.hypeDay`, { fallback: 0, min: 0, int: true, code: "day" });
    if (has(raw, "hypeGain")) numField(h, raw, "hypeGain", `${path}.hypeGain`, { fallback: 0, min: 0, max: 30, code: "hype" });
    if (has(raw, "pool")) numField(h, raw, "pool", `${path}.pool`, { fallback: 0, min: 0, code: "money" });
    if (has(raw, "ownerId")) {
      const owner = parseNumber(raw.ownerId);
      if (owner === undefined || !ctx.playerIds.has(Math.trunc(owner))) deleteKey(h, raw, "ownerId", `${path}.ownerId`, "reference-orphaned");
      else if (raw.ownerId !== Math.trunc(owner)) { raw.ownerId = Math.trunc(owner); h.add(`${path}.ownerId`, "reference-type"); }
    }
    if (has(raw, "dead")) boolField(h, raw, "dead", `${path}.dead`, false);
  }
}

function healWorldObject(input: unknown, ctx: HealContext): { world: WorldState | null; repairs: RepairRecord[]; fatal?: string } {
  const h = new Healer("world");
  if (!isRec(input)) return { world: null, repairs: [{ scope: "world", path: "world", code: "fatal-root" }], fatal: "world-root" };
  const w = input;
  const version = parseNumber(w.v);
  if (version !== undefined && version > 1) {
    return { world: null, repairs: [{ scope: "world", path: "world.v", code: "fatal-version" }], fatal: "world-version" };
  }
  // The clock is core progress: without a knowable clock there is no honest
  // world to restore, so this is isolated rather than fabricated.
  const clockRaw = parseNumber(w.clockMin);
  if (clockRaw === undefined || !Number.isFinite(clockRaw)) {
    return { world: null, repairs: [{ scope: "world", path: "world.clockMin", code: "fatal-clock" }], fatal: "world-clock" };
  }
  if (w.v !== 1) { w.v = 1; h.add("world.v", "version-normalized"); }
  const maxClock = DAY_MIN * 36500;
  numField(h, w, "clockMin", "world.clockMin", { min: 0, max: maxClock, code: "clock" });
  const clockMin = w.clockMin as number;
  const day = dayIndexOf(clockMin);

  // Season anchor, including the pre-law migration for worlds that predate
  // the anchor fields. A boundary day whose rollover has not run yet is a
  // legitimate pending state and is left for the tick.
  const roomLen = clamp(Math.trunc(ctx.roomSeasonLength) || SEASON_MIN, SEASON_MIN, SEASON_MAX);
  const anchorMissing = !has(w, "seasonNo") || !has(w, "seasonStartDay") || !has(w, "seasonLen")
    || parseNumber(w.seasonNo) === undefined || parseNumber(w.seasonStartDay) === undefined || parseNumber(w.seasonLen) === undefined;
  if (anchorMissing) {
    const oldLen = Math.max(1, Math.trunc(ctx.roomSeasonLength) || 7);
    const oldSeason = Math.floor((day - 1) / oldLen) + 1;
    const oldStart = (oldSeason - 1) * oldLen + 1;
    const elapsed = day - oldStart + 1;
    w.seasonNo = oldSeason;
    w.seasonStartDay = oldStart;
    w.seasonLen = Math.max(roomLen, elapsed);
    h.add("world.season", "season-anchor-backfilled");
  } else {
    numField(h, w, "seasonNo", "world.seasonNo", { fallback: 1, min: 1, int: true, code: "season" });
    numField(h, w, "seasonStartDay", "world.seasonStartDay", { fallback: 1, min: 1, int: true, code: "season" });
    numField(h, w, "seasonLen", "world.seasonLen", { fallback: roomLen, min: SEASON_MIN, max: SEASON_MAX, int: true, code: "season-length" });
    const start = w.seasonStartDay as number;
    const len = w.seasonLen as number;
    if (start > day) {
      w.seasonStartDay = day;
      h.add("world.seasonStartDay", "season-start-future");
    } else if (day - start + 1 > len + 1) {
      // More than the pending boundary day has passed without the anchor
      // flipping: project the anchor to the season the clock is actually in.
      const projected = seasonOf(w as unknown as WorldState, day);
      const seasonDay = (((day - start) % len) + len) % len + 1;
      w.seasonNo = Math.max(1, projected);
      w.seasonStartDay = day - seasonDay + 1;
      h.add("world.season", "season-anchor-stuck");
    }
  }
  const seasonLen = w.seasonLen as number;
  const season = seasonOf(w as unknown as WorldState, day);

  const lastTick = parseNumber(w.lastTickMs);
  if (lastTick === undefined || !Number.isFinite(lastTick) || lastTick < 0 || lastTick > ctx.now + 5 * 60_000) {
    w.lastTickMs = ctx.now;
    h.add("world.lastTickMs", "tick-time-normalized");
  } else if (typeof w.lastTickMs === "string") {
    w.lastTickMs = lastTick; h.add("world.lastTickMs", "tick-time-string");
  }
  const started = parseNumber(w.startedAtMs);
  if (started === undefined || !Number.isFinite(started) || started < 0 || started > ctx.now + 5 * 60_000) {
    w.startedAtMs = ctx.now; h.add("world.startedAtMs", "start-time-normalized");
  } else if (typeof w.startedAtMs === "string") {
    w.startedAtMs = started; h.add("world.startedAtMs", "start-time-string");
  }

  healMarket(h, w, ctx);

  const corps = recField(h, w, "corps", "world.corps");
  const corpTpl = canonicalCorps();
  for (const corp of CORPS) {
    if (!isRec(corps[corp.id])) { corps[corp.id] = corpTpl[corp.id]; h.add(`world.corps.${corp.id}`, "corp-missing"); }
  }
  for (const [id, raw] of Object.entries(corps)) {
    const path = `world.corps.${id}`;
    if (!CORP_MAP[id] || !isRec(raw)) { delete corps[id]; h.add(path, "corp-orphaned"); continue; }
    if (raw.id !== id) { raw.id = id; h.add(`${path}.id`, "corp-id"); }
    numField(h, raw, "security", `${path}.security`, { fallback: 25, min: 0, max: 100, code: "meter" });
    numField(h, raw, "hardenedDays", `${path}.hardenedDays`, { fallback: 0, min: 0, int: true, code: "days" });
    numField(h, raw, "lastHitDay", `${path}.lastHitDay`, { fallback: 0, min: 0, max: day, int: true, code: "day" });
    if (raw.stockSym !== CORP_MAP[id]!.stockSym) { raw.stockSym = CORP_MAP[id]!.stockSym; h.add(`${path}.stockSym`, "corp-symbol"); }
    const earn = parseNumber(raw.earningsDay);
    if (earn === undefined || !(earn === 99 || (Number.isInteger(earn) && earn >= 1 && earn <= seasonLen))) {
      raw.earningsDay = 99; h.add(`${path}.earningsDay`, "earnings-day-invalid");
    } else if (typeof raw.earningsDay === "string") { raw.earningsDay = earn; h.add(`${path}.earningsDay`, "earnings-day-string"); }
    boolField(h, raw, "flipped", `${path}.flipped`, false);
  }

  numField(h, w, "fedPressure", "world.fedPressure", { fallback: 8, min: 0, max: 100, code: "meter" });
  numField(h, w, "quietDays", "world.quietDays", { fallback: 0, min: 0, int: true, code: "days" });
  numField(h, w, "floorRep", "world.floorRep", { fallback: 10, min: 0, max: 100, code: "meter" });
  numField(h, w, "journalist", "world.journalist", { fallback: 0, min: 0, max: 100, code: "meter" });

  if (typeof w.informantId !== "string" || !COWORKER_IDS.has(w.informantId)) {
    // The CI must be one of the coworkers; a corrupt identity cannot be
    // recovered, so it is deterministically reassigned and stale knowledge
    // of the old identity is cleared rather than left pointing at nobody.
    w.informantId = COWORKERS[0]!.id;
    w.informantKnownBy = [];
    w.informantFed = false;
    h.add("world.informantId", "informant-reassigned");
  }
  cleanIdArray(h, w, "informantKnownBy", "world.informantKnownBy", { valid: ctx.playerIds, dedupe: true });
  boolField(h, w, "informantFed", "world.informantFed", false);
  boolField(h, w, "ciLeakDone", "world.ciLeakDone", false);

  const blacklistRaw = arrayField(h, w, "blacklist", "world.blacklist");
  const blacklist: unknown[] = [];
  const blackSeen = new Set<string>();
  for (const item of blacklistRaw) {
    if (!isRec(item) || typeof item.personaKey !== "string" || !PERSONA_MAP[item.personaKey] || blackSeen.has(item.personaKey)) continue;
    blackSeen.add(item.personaKey);
    strField(h, item, "label", "world.blacklist.label", { fallback: PERSONA_MAP[item.personaKey]!.label, nonempty: true });
    strField(h, item, "by", "world.blacklist.by", { fallback: "", nonempty: false });
    blacklist.push(item);
  }
  setArray(h, w, "blacklist", "world.blacklist", blacklist, "references-cleaned");

  const plansRaw = arrayField(h, w, "plans", "world.plans");
  const plans: unknown[] = [];
  const planIds = new Set<number>();
  let planMax = 0;
  for (const item of plansRaw) if (isRec(item)) { const n = parseNumber(item.id); if (n !== undefined && Number.isFinite(n)) planMax = Math.max(planMax, Math.trunc(n)); }
  for (const item of plansRaw) {
    if (!isRec(item)) continue;
    let id = parseNumber(item.id);
    if (id === undefined || !Number.isFinite(id) || planIds.has(Math.trunc(id))) { id = ++planMax; h.add("world.plans.id", "duplicate-id"); }
    id = Math.trunc(id); planIds.add(id);
    if (item.id !== id) item.id = id;
    strField(h, item, "author", "world.plans.author", { fallback: "", nonempty: false });
    const text = strField(h, item, "text", "world.plans.text", { fallback: "", max: 200 });
    if (!text) continue;
    numField(h, item, "day", "world.plans.day", { fallback: day, min: 1, max: day, int: true, code: "day" });
    plans.push(item);
  }
  setArray(h, w, "plans", "world.plans", plans, "array-cleaned");

  numField(h, w, "scriptDay", "world.scriptDay", { fallback: 0, min: 0, max: day, int: true, code: "day" });
  const scriptRaw = arrayField(h, w, "scriptOptions", "world.scriptOptions");
  let scriptOptions: number[] = [];
  for (const v of scriptRaw) {
    const n = parseNumber(v);
    if (n === undefined || !Number.isInteger(n) || n < 0 || n >= SCRIPTS_OF_DAY.length || scriptOptions.includes(n)) continue;
    scriptOptions.push(n);
  }
  if (scriptOptions.length > 0 && scriptOptions.length < 3) {
    for (let i = 0; scriptOptions.length < 3 && i < SCRIPTS_OF_DAY.length; i++) if (!scriptOptions.includes(i)) scriptOptions.push(i);
  }
  if (scriptOptions.length > 3) scriptOptions = scriptOptions.slice(0, 3);
  setArray(h, w, "scriptOptions", "world.scriptOptions", scriptOptions, "script-options-cleaned");
  const scriptVotes = recField(h, w, "scriptVotes", "world.scriptVotes");
  for (const [pid, v] of Object.entries(scriptVotes)) {
    const id = parseNumber(pid); const vote = parseNumber(v);
    if (id === undefined || !ctx.playerIds.has(Math.trunc(id)) || vote === undefined || !Number.isFinite(vote)) {
      delete scriptVotes[pid]; h.add("world.scriptVotes", "reference-orphaned"); continue;
    }
    const clean = clamp(Math.trunc(vote), 0, 2);
    if (scriptVotes[pid] !== clean) { scriptVotes[pid] = clean; h.add("world.scriptVotes", "vote-normalized"); }
  }
  numField(h, w, "scriptWinner", "world.scriptWinner", { fallback: -1, min: -1, max: 2, int: true, code: "script" });
  if ((w.scriptWinner as number) >= scriptOptions.length && scriptOptions.length === 0) {
    w.scriptWinner = -1; h.add("world.scriptWinner", "script-winner-orphaned");
  }
  numField(h, w, "scriptLive", "world.scriptLive", { fallback: -1, min: -1, max: SCRIPTS_OF_DAY.length - 1, int: true, code: "script" });

  if (w.tableGoal !== null && w.tableGoal !== undefined) {
    if (!isRec(w.tableGoal)) { w.tableGoal = null; h.add("world.tableGoal", "object-invalid"); }
    else {
      const goal = w.tableGoal;
      const target = numField(h, goal, "target", "world.tableGoal.target", { fallback: 1, min: 1, code: "money" })!;
      numField(h, goal, "progress", "world.tableGoal.progress", { fallback: 0, min: 0, code: "money" });
      strField(h, goal, "desc", "world.tableGoal.desc", { fallback: `Table goal: the room banks $${Math.round(target).toLocaleString("en-US")} combined this season`, nonempty: true });
      boolField(h, goal, "done", "world.tableGoal.done", false);
      strField(h, goal, "reward", "world.tableGoal.reward", { fallback: "Heat holiday: shared federal pressure -20", nonempty: true });
    }
  } else if (!has(w, "tableGoal")) { w.tableGoal = null; h.add("world.tableGoal", "object-missing"); }

  numField(h, w, "insurancePool", "world.insurancePool", { fallback: 0, min: 0, code: "money" });
  cleanIdArray(h, w, "insuranceMembers", "world.insuranceMembers", { valid: ctx.playerIds, dedupe: true });
  numField(h, w, "safehouseFund", "world.safehouseFund", { fallback: 0, min: 0, code: "money" });
  const derivedSafehouse = Math.min(3, Math.floor((w.safehouseFund as number) / 2500));
  if (w.safehouseLevel !== derivedSafehouse) { w.safehouseLevel = derivedSafehouse; h.add("world.safehouseLevel", "derived-level"); }
  cleanIdArray(h, w, "bailRotation", "world.bailRotation", { valid: ctx.activePlayerIds, dedupe: true });

  const pool = recField(h, w, "pool", "world.pool");
  const poolTpl = canonicalPool();
  for (const key of Object.keys(PERSONA_MAP)) {
    if (!isRec(pool[key])) { pool[key] = poolTpl[key]; h.add(`world.pool.${key}`, "pool-missing"); }
  }
  for (const [key, raw] of Object.entries(pool)) {
    const path = `world.pool.${key}`;
    if (!PERSONA_MAP[key] || !isRec(raw)) { delete pool[key]; h.add(path, "pool-orphaned"); continue; }
    if (raw.busyBy !== null && raw.busyBy !== undefined) {
      const busy = parseNumber(raw.busyBy);
      if (busy === undefined || !ctx.playerIds.has(Math.trunc(busy))) { raw.busyBy = null; h.add(`${path}.busyBy`, "reference-orphaned"); }
      else if (raw.busyBy !== Math.trunc(busy)) { raw.busyBy = Math.trunc(busy); h.add(`${path}.busyBy`, "reference-type"); }
    } else if (!has(raw, "busyBy")) { raw.busyBy = null; h.add(`${path}.busyBy`, "reference-missing"); }
    numField(h, raw, "busyUntil", `${path}.busyUntil`, { fallback: 0, min: 0, code: "clock" });
    numField(h, raw, "cooldownUntil", `${path}.cooldownUntil`, { fallback: 0, min: 0, code: "clock" });
    if (raw.busyBy !== null && (raw.busyUntil as number) <= clockMin) {
      raw.busyBy = null; h.add(`${path}.busyBy`, "busy-stale");
    }
    numField(h, raw, "grudge", `${path}.grudge`, { fallback: 0, min: 0, max: 30, code: "meter" });
    numField(h, raw, "workedCount", `${path}.workedCount`, { fallback: 0, min: 0, int: true, code: "count" });
  }

  const coworkers = recField(h, w, "coworkers", "world.coworkers");
  const cwTpl = canonicalCoworkers();
  for (const c of COWORKERS) {
    if (!isRec(coworkers[c.id])) { coworkers[c.id] = cwTpl[c.id]; h.add(`world.coworkers.${c.id}`, "coworker-missing"); }
  }
  for (const [id, raw] of Object.entries(coworkers)) {
    const path = `world.coworkers.${id}`;
    if (!COWORKER_IDS.has(id) || !isRec(raw)) { delete coworkers[id]; h.add(path, "coworker-orphaned"); continue; }
    numField(h, raw, "todayEarned", `${path}.todayEarned`, { fallback: 0, min: 0, code: "money" });
    numField(h, raw, "seasonEarned", `${path}.seasonEarned`, { fallback: 0, min: 0, code: "money" });
    numField(h, raw, "rate", `${path}.rate`, { fallback: (COWORKERS.find((c) => c.id === id)?.skill ?? 5) * 12, min: 0.01, code: "money" });
    strField(h, raw, "mood", `${path}.mood`, { fallback: "working", nonempty: true });
  }

  // Bets, services, bounties: escrow-bearing records are kept whenever the
  // record itself is coherent; only incoherent/orphaned listings go.
  const betsRaw = arrayField(h, w, "bets", "world.bets");
  const bets: unknown[] = [];
  const betIds = new Set<number>();
  for (const item of betsRaw) {
    if (!isRec(item)) continue;
    const id = parseNumber(item.id);
    if (id === undefined || !Number.isFinite(id) || betIds.has(Math.trunc(id))) { h.add("world.bets.id", "duplicate-id"); continue; }
    betIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    numField(h, item, "creatorId", "world.bets.creatorId", { fallback: 0, min: 0, int: true, code: "reference" });
    strField(h, item, "creatorName", "world.bets.creatorName", { fallback: "", max: 40 });
    strField(h, item, "desc", "world.bets.desc", { fallback: "Side bet", max: 120, nonempty: true });
    enumField(h, item, "kind", "world.bets.kind", ["firstCapture", "manual"] as const, "manual");
    numField(h, item, "stake", "world.bets.stake", { fallback: 10, min: 0.01, code: "money" });
    const entriesRaw = arrayField(h, item, "entries", "world.bets.entries");
    const entries: unknown[] = [];
    const entrySeen = new Set<number>();
    for (const e of entriesRaw) {
      if (!isRec(e)) continue;
      const pid = parseNumber(e.playerId);
      if (pid === undefined || entrySeen.has(Math.trunc(pid))) continue;
      entrySeen.add(Math.trunc(pid)); if (e.playerId !== Math.trunc(pid)) e.playerId = Math.trunc(pid);
      strField(h, e, "name", "world.bets.entries.name", { fallback: ctx.playerNames?.get(Math.trunc(pid)) ?? "", max: 40 });
      strField(h, e, "pick", "world.bets.entries.pick", { fallback: "", max: 40 });
      entries.push(e);
    }
    setArray(h, item, "entries", "world.bets.entries", entries, "array-cleaned");
    boolField(h, item, "settled", "world.bets.settled", false);
    if (has(item, "winnerName")) strField(h, item, "winnerName", "world.bets.winnerName", { fallback: "", max: 40 });
    bets.push(item);
  }
  setArray(h, w, "bets", "world.bets", bets, "array-cleaned");

  const plaquesRaw = arrayField(h, w, "plaques", "world.plaques");
  const plaques: unknown[] = [];
  const plaqueSeen = new Set<string>();
  for (const item of plaquesRaw) {
    if (!isRec(item)) continue;
    numField(h, item, "id", "world.plaques.id", { fallback: plaques.length + 1, int: true, code: "reference" });
    strField(h, item, "title", "world.plaques.title", { fallback: "", nonempty: true });
    strField(h, item, "holder", "world.plaques.holder", { fallback: "", nonempty: true });
    strField(h, item, "detail", "world.plaques.detail", { fallback: "" });
    numField(h, item, "season", "world.plaques.season", { fallback: season, min: 1, int: true, code: "season" });
    const key = JSON.stringify([item.title, item.holder, item.detail, item.season]);
    if (plaqueSeen.has(key)) continue;
    plaqueSeen.add(key); plaques.push(item);
  }
  setArray(h, w, "plaques", "world.plaques", plaques, "array-cleaned");

  const legacyRaw = arrayField(h, w, "legacyCards", "world.legacyCards");
  const legacy: unknown[] = [];
  const legacySeen = new Set<string>();
  for (const item of legacyRaw) {
    if (!isRec(item)) continue;
    strField(h, item, "playerName", "world.legacyCards.playerName", { fallback: "", nonempty: true });
    numField(h, item, "season", "world.legacyCards.season", { fallback: season, min: 1, int: true, code: "season" });
    numField(h, item, "earned", "world.legacyCards.earned", { fallback: 0, min: 0, code: "money" });
    numField(h, item, "biggestBag", "world.legacyCards.biggestBag", { fallback: 0, min: 0, code: "money" });
    numField(h, item, "captures", "world.legacyCards.captures", { fallback: 0, min: 0, int: true, code: "count" });
    strField(h, item, "ending", "world.legacyCards.ending", { fallback: "" });
    const key = JSON.stringify(item);
    if (legacySeen.has(key)) continue;
    legacySeen.add(key); legacy.push(item);
  }
  setArray(h, w, "legacyCards", "world.legacyCards", legacy, "array-cleaned");

  if (w.syndicate !== null && w.syndicate !== undefined) {
    if (!isRec(w.syndicate)) { w.syndicate = null; h.add("world.syndicate", "object-invalid"); }
    else {
      const s = w.syndicate;
      cleanIdArray(h, s, "owners", "world.syndicate.owners", { valid: ctx.playerIds, dedupe: true });
      if (has(s, "formerOwners")) cleanIdArray(h, s, "formerOwners", "world.syndicate.formerOwners", { valid: ctx.playerIds, dedupe: true });
      numField(h, s, "stage", "world.syndicate.stage", { fallback: 1, min: 1, max: 4, int: true, code: "stage" });
      cleanStringArray(h, s, "pieces", "world.syndicate.pieces", { valid: CENTER_PIECE_IDS });
      cleanStringArray(h, s, "staff", "world.syndicate.staff", { dedupe: true });
      numField(h, s, "balance", "world.syndicate.balance", { fallback: 0, min: 0, code: "money" });
      strField(h, s, "name", "world.syndicate.name", { fallback: "The Syndicate", max: 40, nonempty: true });
      if ((s.owners as number[]).length === 0) { w.syndicate = null; h.add("world.syndicate", "owners-orphaned"); }
    }
  } else if (!has(w, "syndicate")) { w.syndicate = null; h.add("world.syndicate", "object-missing"); }

  const servicesRaw = arrayField(h, w, "services", "world.services");
  const services: unknown[] = [];
  const serviceIds = new Set<number>();
  for (const item of servicesRaw) {
    if (!isRec(item)) continue;
    const id = parseNumber(item.id);
    const seller = parseNumber(item.sellerId);
    if (id === undefined || !Number.isFinite(id) || serviceIds.has(Math.trunc(id))) { h.add("world.services.id", "duplicate-id"); continue; }
    if (seller === undefined || !ctx.playerIds.has(Math.trunc(seller))) { h.add("world.services.sellerId", "reference-orphaned"); continue; }
    serviceIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    if (item.sellerId !== Math.trunc(seller)) item.sellerId = Math.trunc(seller);
    strField(h, item, "sellerName", "world.services.sellerName", { fallback: ctx.playerNames?.get(Math.trunc(seller)) ?? "", max: 40 });
    enumField(h, item, "kind", "world.services.kind", ["leads", "laundry", "fixer"] as const, "leads");
    strField(h, item, "desc", "world.services.desc", { fallback: "", max: 120 });
    numField(h, item, "price", "world.services.price", { fallback: 10, min: 0.01, code: "money" });
    services.push(item);
  }
  setArray(h, w, "services", "world.services", services, "array-cleaned");

  const bountiesRaw = arrayField(h, w, "bounties", "world.bounties");
  const bounties: unknown[] = [];
  const bountyIds = new Set<number>();
  for (const item of bountiesRaw) {
    if (!isRec(item)) continue;
    const id = parseNumber(item.id);
    if (id === undefined || !Number.isFinite(id) || bountyIds.has(Math.trunc(id))) { h.add("world.bounties.id", "duplicate-id"); continue; }
    bountyIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    numField(h, item, "posterId", "world.bounties.posterId", { fallback: 0, min: 0, int: true, code: "reference" });
    numField(h, item, "targetId", "world.bounties.targetId", { fallback: 0, min: 0, int: true, code: "reference" });
    strField(h, item, "posterName", "world.bounties.posterName", { fallback: "", max: 40 });
    strField(h, item, "targetName", "world.bounties.targetName", { fallback: "", max: 40 });
    numField(h, item, "amount", "world.bounties.amount", { fallback: 50, min: 0.01, code: "money" });
    enumField(h, item, "kind", "world.bounties.kind", ["sabotage", "expose"] as const, "sabotage");
    if (has(item, "claimedBy")) strField(h, item, "claimedBy", "world.bounties.claimedBy", { fallback: "", max: 40 });
    bounties.push(item);
  }
  setArray(h, w, "bounties", "world.bounties", bounties, "array-cleaned");

  if (w.auction !== null && w.auction !== undefined) {
    if (!isRec(w.auction) || typeof w.auction.personaKey !== "string" || !PERSONA_MAP[w.auction.personaKey]) {
      // Bid escrow is refunded in the cross-operator pass before this is
      // dropped there; here an incoherent auction shell is only marked by
      // clearing it when it carries no readable bids.
      if (isRec(w.auction) && isRec(w.auction.bids) && Object.keys(w.auction.bids).length > 0) {
        // leave for cross pass refund handling
      } else { w.auction = null; h.add("world.auction", "auction-invalid"); }
    } else {
      const a = w.auction;
      strField(h, a, "label", "world.auction.label", { fallback: PERSONA_MAP[a.personaKey as string]!.label, nonempty: true });
      const bids = recField(h, a, "bids", "world.auction.bids");
      for (const [pid, v] of Object.entries(bids)) {
        const id = parseNumber(pid); const amt = parseNumber(v);
        if (id === undefined || !ctx.playerIds.has(Math.trunc(id)) || amt === undefined || !Number.isFinite(amt) || amt <= 0) {
          delete bids[pid]; h.add("world.auction.bids", "reference-orphaned"); continue;
        }
        if (bids[pid] !== amt) { bids[pid] = amt; h.add("world.auction.bids", "money-string"); }
      }
      numField(h, a, "endsAtMin", "world.auction.endsAtMin", { fallback: clockMin, min: 0, code: "clock" });
    }
  } else if (!has(w, "auction")) { w.auction = null; h.add("world.auction", "object-missing"); }

  if (w.raid !== null && w.raid !== undefined) {
    if (!isRec(w.raid)) { w.raid = null; h.add("world.raid", "object-invalid"); }
    else {
      const r = w.raid;
      boolField(h, r, "active", "world.raid.active", false);
      boolField(h, r, "resolved", "world.raid.resolved", false);
      if (r.resolved === true && r.active === true) { r.active = false; h.add("world.raid.active", "raid-resolved"); }
      numField(h, r, "day", "world.raid.day", { fallback: day, min: 1, int: true, code: "day" });
      const shreds = recField(h, r, "shreds", "world.raid.shreds");
      for (const [pid, v] of Object.entries(shreds)) {
        const id = parseNumber(pid); const n = parseNumber(v);
        if (id === undefined || !ctx.playerIds.has(Math.trunc(id)) || n === undefined || !Number.isFinite(n) || n < 0) {
          delete shreds[pid]; h.add("world.raid.shreds", "reference-orphaned"); continue;
        }
        const clean = Math.trunc(n);
        if (shreds[pid] !== clean) { shreds[pid] = clean; h.add("world.raid.shreds", "count-normalized"); }
      }
    }
  } else if (!has(w, "raid")) { w.raid = null; h.add("world.raid", "object-missing"); }

  if (w.huddle !== null && w.huddle !== undefined) {
    if (!isRec(w.huddle)) { w.huddle = null; h.add("world.huddle", "object-invalid"); }
    else {
      numField(h, w.huddle, "untilMin", "world.huddle.untilMin", { fallback: clockMin, min: 0, code: "clock" });
      strField(h, w.huddle, "reason", "world.huddle.reason", { fallback: "Emergency", max: 120, nonempty: true });
    }
  } else if (!has(w, "huddle")) { w.huddle = null; h.add("world.huddle", "object-missing"); }

  if (w.draft !== null && w.draft !== undefined) {
    if (!isRec(w.draft)) { w.draft = null; h.add("world.draft", "object-invalid"); }
    else {
      const d = w.draft;
      numField(h, d, "season", "world.draft.season", { fallback: season, min: 1, int: true, code: "season" });
      cleanIdArray(h, d, "order", "world.draft.order", { valid: ctx.activePlayerIds });
      numField(h, d, "turnIdx", "world.draft.turnIdx", { fallback: 0, min: 0, int: true, code: "count" });
      const picked = recField(h, d, "picked", "world.draft.picked");
      const taken = new Set<string>();
      for (const [pid, v] of Object.entries(picked)) {
        const id = parseNumber(pid);
        if (id === undefined || !ctx.playerIds.has(Math.trunc(id)) || !Array.isArray(v)) {
          delete picked[pid]; h.add("world.draft.picked", "reference-orphaned"); continue;
        }
        const clean: string[] = [];
        for (const cid of v) {
          if (typeof cid !== "string" || !COWORKER_IDS.has(cid) || taken.has(cid)) continue;
          taken.add(cid); clean.push(cid);
        }
        if (clean.length !== v.length || clean.some((x, i) => x !== v[i])) { picked[pid] = clean; h.add("world.draft.picked", "references-cleaned"); }
      }
      if ((d.order as number[]).length === 0) { w.draft = null; h.add("world.draft", "order-orphaned"); }
    }
  } else if (!has(w, "draft")) { w.draft = null; h.add("world.draft", "object-missing"); }

  if (w.pot !== null && w.pot !== undefined) {
    if (!isRec(w.pot)) { w.pot = null; h.add("world.pot", "object-invalid"); }
    else {
      const p = w.pot;
      numField(h, p, "season", "world.pot.season", { fallback: season, min: 1, int: true, code: "season" });
      const contributions = recField(h, p, "contributions", "world.pot.contributions");
      let sum = 0;
      for (const [pid, v] of Object.entries(contributions)) {
        const id = parseNumber(pid); const amt = parseNumber(v);
        if (id === undefined || !ctx.playerIds.has(Math.trunc(id)) || amt === undefined || !Number.isFinite(amt) || amt <= 0) {
          delete contributions[pid]; h.add("world.pot.contributions", "reference-orphaned"); continue;
        }
        if (contributions[pid] !== amt) { contributions[pid] = amt; h.add("world.pot.contributions", "money-string"); }
        sum += amt;
      }
      if (p.total !== sum) { p.total = sum; h.add("world.pot.total", "derived-total"); }
      boolField(h, p, "done", "world.pot.done", false);
    }
  } else if (!has(w, "pot")) { w.pot = null; h.add("world.pot", "object-missing"); }

  numField(h, w, "seasonPlaquesGiven", "world.seasonPlaquesGiven", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, w, "pressConfDay", "world.pressConfDay", { fallback: 0, min: 0, max: day, int: true, code: "day" });
  numField(h, w, "holidayDay", "world.holidayDay", { fallback: 0, min: 0, max: day, int: true, code: "day" });
  const firstCapture = numField(h, w, "firstCaptureSeason", "world.firstCaptureSeason", { fallback: 0, min: 0, int: true, code: "season" })!;
  if (firstCapture > season) { w.firstCaptureSeason = 0; h.add("world.firstCaptureSeason", "season-future"); }
  strField(h, w, "pleaNamer", "world.pleaNamer", { fallback: "", max: 40 });

  const weather = recField(h, w, "weather", "world.weather");
  const weatherKind = WEATHERS.find((x) => x.id === weather.id) ?? WEATHERS[0]!;
  if (weather.id !== weatherKind.id) { weather.id = weatherKind.id; h.add("world.weather.id", "weather-invalid"); }
  if (weather.label !== weatherKind.label) { weather.label = weatherKind.label; h.add("world.weather.label", "weather-label"); }
  numField(h, weather, "day", "world.weather.day", { fallback: day, min: 1, max: day, int: true, code: "day" });

  const salMood = recField(h, w, "salMood", "world.salMood");
  enumField(h, salMood, "kind", "world.salMood.kind", ["generous", "standard", "sour"] as const, "standard");
  numField(h, salMood, "day", "world.salMood.day", { fallback: day, min: 1, max: day, int: true, code: "day" });

  const emotions = recField(h, w, "emotions", "world.emotions");
  for (const [id, raw] of Object.entries(emotions)) {
    const path = `world.emotions.${id}`;
    const validId = COWORKER_IDS.has(id) || !!PERSONA_MAP[id] || id === "sal" || id === "mom" || id === "silas";
    if (!validId || !isRec(raw)) { delete emotions[id]; h.add(path, "emotion-orphaned"); continue; }
    if (typeof raw.e !== "string" || !EMOTIONS.has(raw.e)) { raw.e = "calm"; h.add(`${path}.e`, "emotion-invalid"); }
    numField(h, raw, "i", `${path}.i`, { fallback: 20, min: 0, max: 100, code: "meter" });
    const memRaw = arrayField(h, raw, "mem", `${path}.mem`);
    const mem: unknown[] = [];
    for (const m of memRaw) {
      if (!isRec(m)) continue;
      strField(h, m, "text", `${path}.mem.text`, { fallback: "" });
      if (typeof m.e !== "string" || !EMOTIONS.has(m.e)) { m.e = raw.e; h.add(`${path}.mem.e`, "emotion-invalid"); }
      numField(h, m, "day", `${path}.mem.day`, { fallback: day, min: 1, max: day, int: true, code: "day" });
      if (has(m, "scar")) boolField(h, m, "scar", `${path}.mem.scar`, false);
      mem.push(m);
    }
    setArray(h, raw, "mem", `${path}.mem`, mem.length > 5 ? mem.slice(-5) : mem, "array-cleaned");
  }

  const sticky = numField(h, w, "stickyIdx", "world.stickyIdx", { fallback: 0, min: 0, int: true, code: "count" })!;
  if (sticky >= STICKY_NOTES.length) { w.stickyIdx = sticky % STICKY_NOTES.length; h.add("world.stickyIdx", "index-range"); }

  if (w.challenge !== null && w.challenge !== undefined) {
    if (!isRec(w.challenge) || !CHALLENGE_POOL.some((c) => c.kind === (w.challenge as Rec).kind)) {
      w.challenge = null; h.add("world.challenge", "challenge-invalid");
    } else {
      const c = w.challenge;
      strField(h, c, "desc", "world.challenge.desc", { fallback: "", nonempty: true });
      numField(h, c, "target", "world.challenge.target", { fallback: 1, min: 0.01, code: "count" });
      numField(h, c, "reward", "world.challenge.reward", { fallback: 0, min: 0, code: "money" });
      numField(h, c, "day", "world.challenge.day", { fallback: day, min: 1, max: day, int: true, code: "day" });
    }
  } else if (!has(w, "challenge")) { w.challenge = null; h.add("world.challenge", "object-missing"); }

  const contractsRaw = arrayField(h, w, "contracts", "world.contracts");
  const contracts: unknown[] = [];
  const contractIds = new Set<number>();
  for (const item of contractsRaw) {
    if (!isRec(item) || !CONTRACT_POOL.some((c) => c.kind === item.kind)) continue;
    const id = parseNumber(item.id);
    if (id === undefined || !Number.isFinite(id) || contractIds.has(Math.trunc(id))) { h.add("world.contracts.id", "duplicate-id"); continue; }
    contractIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    strField(h, item, "client", "world.contracts.client", { fallback: "", nonempty: true });
    strField(h, item, "desc", "world.contracts.desc", { fallback: "", nonempty: true });
    numField(h, item, "n", "world.contracts.n", { fallback: 1, min: 1, int: true, code: "count" });
    numField(h, item, "reward", "world.contracts.reward", { fallback: 0, min: 0, code: "money" });
    contracts.push(item);
  }
  setArray(h, w, "contracts", "world.contracts", contracts, "array-cleaned");

  const favorsRaw = arrayField(h, w, "favors", "world.favors");
  const favors: unknown[] = [];
  const favorIds = new Set<number>();
  for (const item of favorsRaw) {
    if (!isRec(item)) continue;
    const id = parseNumber(item.id);
    if (id === undefined || !Number.isFinite(id) || favorIds.has(Math.trunc(id))) { h.add("world.favors.id", "duplicate-id"); continue; }
    if (typeof item.fromId !== "string" || (!COWORKER_IDS.has(item.fromId) && !FAVOR_POOL.some((f) => f.from === item.fromId))) continue;
    favorIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    strField(h, item, "text", "world.favors.text", { fallback: "", nonempty: true });
    strField(h, item, "reward", "world.favors.reward", { fallback: "" });
    numField(h, item, "day", "world.favors.day", { fallback: day, min: 1, max: day, int: true, code: "day" });
    favors.push(item);
  }
  setArray(h, w, "favors", "world.favors", favors, "array-cleaned");

  strField(h, w, "rivalName", "world.rivalName", { fallback: "The Ninth Street Floor", nonempty: true });
  numField(h, w, "rivalNetWorth", "world.rivalNetWorth", { fallback: 5000, min: 0, code: "money" });
  boolField(h, w, "rivalSal", "world.rivalSal", false);
  strField(h, w, "agentName", "world.agentName", { fallback: "Special Agent Dana Reyes", nonempty: true });

  if (w.leadVote !== null && w.leadVote !== undefined) {
    if (!isRec(w.leadVote)) { w.leadVote = null; h.add("world.leadVote", "object-invalid"); }
    else {
      const lv = w.leadVote;
      numField(h, lv, "season", "world.leadVote.season", { fallback: season, min: 1, int: true, code: "season" });
      const votes = recField(h, lv, "votes", "world.leadVote.votes");
      for (const [pid, cid] of Object.entries(votes)) {
        const id = parseNumber(pid);
        if (id === undefined || !ctx.playerIds.has(Math.trunc(id)) || typeof cid !== "string" || !COWORKER_IDS.has(cid)) {
          delete votes[pid]; h.add("world.leadVote.votes", "reference-orphaned");
        }
      }
      if (typeof lv.winner !== "string" || (lv.winner !== "" && !COWORKER_IDS.has(lv.winner))) {
        lv.winner = ""; h.add("world.leadVote.winner", "reference-orphaned");
      }
    }
  } else if (!has(w, "leadVote")) { w.leadVote = null; h.add("world.leadVote", "object-missing"); }

  return { world: w as unknown as WorldState, repairs: h.repairs };
}

export interface PlayerHealContext extends HealContext {
  playerId: number;
  day: number;
  season: number;
  clockMin: number;
  marketKeys: ReadonlySet<string>;
}

function healPlayerObject(input: unknown, ctx: PlayerHealContext): { state: PlayerState | null; repairs: RepairRecord[]; fatal?: string } {
  const h = new Healer("player", ctx.playerId);
  if (!isRec(input)) return { state: null, repairs: [{ scope: "player", playerId: ctx.playerId, path: "player", code: "fatal-root" }], fatal: "player-root" };
  const p = input;
  const version = parseNumber(p.v);
  if (version !== undefined && version > 1) {
    return { state: null, repairs: [{ scope: "player", playerId: ctx.playerId, path: "player.v", code: "fatal-version" }], fatal: "player-version" };
  }
  // Core identity and money are never invented. A missing name or a
  // non-finite balance isolates this operator; roommates keep playing and
  // the stored document is preserved for support instead of overwritten.
  if (!isRec(p.profile) || typeof p.profile.name !== "string" || p.profile.name.trim() === "") {
    return { state: null, repairs: [{ scope: "player", playerId: ctx.playerId, path: "player.profile.name", code: "fatal-identity" }], fatal: "player-identity" };
  }
  const balanceRaw = parseNumber(p.balance);
  if (balanceRaw === undefined || !Number.isFinite(balanceRaw)) {
    return { state: null, repairs: [{ scope: "player", playerId: ctx.playerId, path: "player.balance", code: "fatal-balance" }], fatal: "player-balance" };
  }
  if (p.v !== 1) { p.v = 1; h.add("player.v", "version-normalized"); }

  const profile = p.profile;
  strField(h, profile, "name", "player.profile.name", { max: 40, nonempty: true });
  strField(h, profile, "gender", "player.profile.gender", { fallback: "Male", max: 20, nonempty: true });
  strField(h, profile, "skin", "player.profile.skin", { fallback: "#d69a63", max: 12, nonempty: true });
  if (typeof profile.bankId !== "string" || !BANK_IDS.has(profile.bankId)) {
    profile.bankId = "chime"; h.add("player.profile.bankId", "bank-invalid");
  }
  strField(h, profile, "hometown", "player.profile.hometown", { fallback: "Connellsville, PA", max: 60, nonempty: true });

  // Backfill fields added after this operator was created.
  const tpl = newPlayer(profile as unknown as Profile) as unknown as Rec;
  for (const key of Object.keys(tpl)) {
    if (!has(p, key) || p[key] === undefined) { p[key] = tpl[key]; h.add(`player.${key}`, "field-missing"); }
  }

  enumField(h, p, "status", "player.status", ["free", "jailed", "fugitive", "lifer"] as const, "free");
  numField(h, p, "jailReleaseDay", "player.jailReleaseDay", { fallback: 0, min: 0, int: true, code: "day" });
  numField(h, p, "captures", "player.captures", { fallback: 0, min: 0, int: true, code: "count" });
  if (p.status === "lifer" && (p.captures as number) < 3) {
    p.captures = 3; h.add("player.captures", "lifer-captures");
  }
  if (p.hostedBy !== null && p.hostedBy !== undefined) {
    const host = parseNumber(p.hostedBy);
    if (host === undefined || !(Math.trunc(host) === -1 || (ctx.playerIds.has(Math.trunc(host)) && Math.trunc(host) !== ctx.playerId))) {
      p.hostedBy = null; h.add("player.hostedBy", "reference-orphaned");
    } else if (p.hostedBy !== Math.trunc(host)) { p.hostedBy = Math.trunc(host); h.add("player.hostedBy", "reference-type"); }
  } else if (!has(p, "hostedBy")) { p.hostedBy = null; h.add("player.hostedBy", "reference-missing"); }

  numField(h, p, "balance", "player.balance", { code: "money" });
  const offshore = recField(h, p, "offshore", "player.offshore");
  for (const jur of JURISDICTION_IDS) {
    numField(h, offshore, jur, `player.offshore.${jur}`, { fallback: 0, min: 0, code: "money" });
  }
  for (const [jur, v] of Object.entries(offshore)) {
    if ((JURISDICTION_IDS as readonly string[]).includes(jur)) continue;
    const n = parseNumber(v);
    if (n === undefined || !Number.isFinite(n) || n < 0) { delete offshore[jur]; h.add(`player.offshore.${jur}`, "money-invalid"); }
    else if (offshore[jur] !== n) { offshore[jur] = n; h.add(`player.offshore.${jur}`, "money-string"); }
  }
  numField(h, p, "movedDay", "player.movedDay", { fallback: 0, min: 0, max: ctx.day, int: true, code: "day" });
  numField(h, p, "movedToday", "player.movedToday", { fallback: 0, min: 0, code: "money" });

  const portfolio = recField(h, p, "portfolio", "player.portfolio");
  for (const [sym, raw] of Object.entries(portfolio)) {
    const path = `player.portfolio.${sym}`;
    if (!ctx.marketKeys.has(sym) || !isRec(raw)) { delete portfolio[sym]; h.add(path, "reference-orphaned"); continue; }
    const qty = numField(h, raw, "qty", `${path}.qty`, { fallback: 0, min: 0, code: "quantity" })!;
    numField(h, raw, "avg", `${path}.avg`, { fallback: 0, min: 0, code: "price" });
    if (qty <= 0) { delete portfolio[sym]; h.add(path, "position-empty"); }
  }
  const shorts = recField(h, p, "shorts", "player.shorts");
  for (const [sym, raw] of Object.entries(shorts)) {
    const path = `player.shorts.${sym}`;
    if (!ctx.marketKeys.has(sym) || !isRec(raw)) { delete shorts[sym]; h.add(path, "reference-orphaned"); continue; }
    const qty = numField(h, raw, "qty", `${path}.qty`, { fallback: 0, min: 0, code: "quantity" })!;
    const entry = numField(h, raw, "entry", `${path}.entry`, { fallback: 0, min: 0, code: "price" })!;
    numField(h, raw, "margin", `${path}.margin`, { fallback: 0, min: 0, code: "money" });
    if (qty <= 0 || entry <= 0) { delete shorts[sym]; h.add(path, "position-empty"); }
  }
  const alertsRaw = arrayField(h, p, "alerts", "player.alerts");
  const alerts: unknown[] = [];
  const alertIds = new Set<number>();
  for (const item of alertsRaw) {
    if (!isRec(item) || typeof item.sym !== "string" || !ctx.marketKeys.has(item.sym)) continue;
    const id = parseNumber(item.id);
    if (id === undefined || !Number.isFinite(id) || alertIds.has(Math.trunc(id))) { h.add("player.alerts.id", "duplicate-id"); continue; }
    alertIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    enumField(h, item, "dir", "player.alerts.dir", ["above", "below"] as const, "above");
    const price = numField(h, item, "price", "player.alerts.price", { fallback: 0, min: 0, code: "price" })!;
    if (price <= 0) continue;
    alerts.push(item);
  }
  setArray(h, p, "alerts", "player.alerts", alerts, "array-cleaned");

  const limitsRaw = arrayField(h, p, "limitOrders", "player.limitOrders");
  const limits: unknown[] = [];
  const limitIds = new Set<number>();
  for (const item of limitsRaw) {
    if (!isRec(item) || typeof item.sym !== "string" || !ctx.marketKeys.has(item.sym)) continue;
    const id = parseNumber(item.id);
    if (id === undefined || !Number.isFinite(id) || limitIds.has(Math.trunc(id))) { h.add("player.limitOrders.id", "duplicate-id"); continue; }
    limitIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    enumField(h, item, "side", "player.limitOrders.side", ["buy", "sell"] as const, "buy");
    const qty = numField(h, item, "qty", "player.limitOrders.qty", { fallback: 0, min: 0, code: "quantity" })!;
    const price = numField(h, item, "price", "player.limitOrders.price", { fallback: 0, min: 0, code: "price" })!;
    if (qty <= 0 || price <= 0) continue;
    limits.push(item);
  }
  setArray(h, p, "limitOrders", "player.limitOrders", limits, "array-cleaned");

  if (p.coinSym !== null && p.coinSym !== undefined) {
    if (typeof p.coinSym !== "string" || !ctx.marketKeys.has(p.coinSym)) {
      p.coinSym = null; h.add("player.coinSym", "reference-orphaned");
    }
  } else if (!has(p, "coinSym")) { p.coinSym = null; h.add("player.coinSym", "reference-missing"); }

  numField(h, p, "heat", "player.heat", { fallback: 6, min: 0, max: 100, code: "meter" });
  numField(h, p, "fedCase", "player.fedCase", { fallback: 0, min: 0, max: 130, code: "meter" });
  numField(h, p, "stress", "player.stress", { fallback: 10, min: 0, max: 100, code: "meter" });
  numField(h, p, "cred", "player.cred", { fallback: 50, min: 0, max: 100, code: "meter" });
  // Tier 100 is a numeric-safety bound, not a balance cap: quota/payout
  // exponentials stay finite there (1.1^99 / 1.15^99), while an unbounded
  // corrupt tier overflowed both to Infinity and broke the snapshot.
  numField(h, p, "tier", "player.tier", { fallback: 1, min: 1, max: 100, int: true, code: "tier" });
  numField(h, p, "daysMet", "player.daysMet", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, p, "strikes", "player.strikes", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, p, "todayEarned", "player.todayEarned", { fallback: 0, min: 0, code: "money" });
  numField(h, p, "todayCalls", "player.todayCalls", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, p, "todayReports", "player.todayReports", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, p, "lastDayProcessed", "player.lastDayProcessed", { fallback: 1, min: 1, max: ctx.day + 1, int: true, code: "day" });

  const queueRaw = arrayField(h, p, "queue", "player.queue");
  const queue: unknown[] = [];
  const queueIds = new Set<string>();
  for (const item of queueRaw) {
    if (!isRec(item) || typeof item.personaKey !== "string") continue;
    const key = item.personaKey;
    const quick = key === "quick";
    if (!quick && personaBeats(key) === undefined) { h.add("player.queue.personaKey", "reference-orphaned"); continue; }
    let id = typeof item.id === "string" && item.id !== "" ? item.id : "";
    if (!id || queueIds.has(id)) {
      id = `q-healed-${ctx.playerId}-${queue.length}`;
      while (queueIds.has(id)) id += "-x";
      item.id = id; h.add("player.queue.id", "duplicate-id");
    }
    queueIds.add(id);
    if (quick) {
      const qk = typeof item.quick === "string" && item.quick in SP_QUICK ? item.quick : undefined;
      if (!qk) { h.add("player.queue.quick", "quick-invalid"); continue; }
      const q = SP_QUICK[qk as keyof typeof SP_QUICK];
      strField(h, item, "name", "player.queue.name", { fallback: q.name, nonempty: true });
      strField(h, item, "hint", "player.queue.hint", { fallback: q.hint });
      strField(h, item, "kind", "player.queue.kind", { fallback: "Dead Air", nonempty: true });
    } else {
      strField(h, item, "name", "player.queue.name", { fallback: personaName(key) ?? key, nonempty: true });
      strField(h, item, "hint", "player.queue.hint", { fallback: PERSONA_MAP[key]?.hint ?? "" });
      strField(h, item, "kind", "player.queue.kind", { fallback: personaKind(key) ?? "Call", nonempty: true });
      if (has(item, "quick")) deleteKey(h, item, "quick", "player.queue.quick", "quick-orphaned");
    }
    if (has(item, "nameOverride")) strField(h, item, "nameOverride", "player.queue.nameOverride", { fallback: "", nonempty: false });
    if (has(item, "callbackAt")) numField(h, item, "callbackAt", "player.queue.callbackAt", { fallback: ctx.clockMin, min: 0, code: "clock" });
    if (has(item, "premium")) boolField(h, item, "premium", "player.queue.premium", false);
    if (has(item, "inbound")) boolField(h, item, "inbound", "player.queue.inbound", false);
    if (has(item, "expiresDay")) numField(h, item, "expiresDay", "player.queue.expiresDay", { fallback: ctx.day, min: 0, int: true, code: "day" });
    queue.push(item);
  }
  setArray(h, p, "queue", "player.queue", queue, "array-cleaned");
  if ((p.status === "jailed" || p.status === "lifer" || p.status === "fugitive") && (p.queue as unknown[]).length > 0) {
    p.queue = []; h.add("player.queue", "queue-while-inside");
  }

  if (p.activeCall !== null && p.activeCall !== undefined) {
    const call = p.activeCall;
    let clearCall = false;
    if (!isRec(call) || typeof call.personaKey !== "string" || personaBeats(call.personaKey) === undefined) {
      clearCall = true; h.add("player.activeCall", "call-orphaned");
    } else {
      const key = call.personaKey;
      const beats = personaBeats(key)!;
      const beat = parseNumber(call.beat);
      if (beat === undefined || !Number.isFinite(beat) || Math.trunc(beat) >= beats) {
        clearCall = true; h.add("player.activeCall.beat", "call-stuck");
      } else {
        if (call.beat !== Math.max(0, Math.trunc(beat))) { call.beat = Math.max(0, Math.trunc(beat)); h.add("player.activeCall.beat", "call-beat-normalized"); }
        strField(h, call, "name", "player.activeCall.name", { fallback: personaName(key) ?? key, nonempty: true });
        strField(h, call, "kind", "player.activeCall.kind", { fallback: personaKind(key) ?? "Call", nonempty: true });
        numField(h, call, "trust", "player.activeCall.trust", { fallback: 0, min: 0, max: 100, code: "meter" });
        numField(h, call, "susp", "player.activeCall.susp", { fallback: 0, min: 0, max: 100, code: "meter" });
        const logRaw = arrayField(h, call, "log", "player.activeCall.log");
        const log: unknown[] = [];
        for (const line of logRaw) {
          if (!isRec(line)) continue;
          strField(h, line, "who", "player.activeCall.log.who", { fallback: call.name as string, nonempty: true });
          strField(h, line, "text", "player.activeCall.log.text", { fallback: "" });
          log.push(line);
        }
        setArray(h, call, "log", "player.activeCall.log", log, "array-cleaned");
        boolField(h, call, "sting", "player.activeCall.sting", !!PERSONA_MAP[key]?.sting);
        const started = numField(h, call, "startedMin", "player.activeCall.startedMin", { fallback: ctx.clockMin, min: 0, code: "clock" })!;
        if (started > ctx.clockMin) { call.startedMin = ctx.clockMin; h.add("player.activeCall.startedMin", "clock-future"); }
        numField(h, call, "freeUsed", "player.activeCall.freeUsed", { fallback: 0, min: 0, int: true, code: "count" });
        if (has(call, "corpId")) {
          const corpId = call.corpId;
          if (typeof corpId !== "string" || !CORP_MAP[corpId]) {
            clearCall = true; h.add("player.activeCall.corpId", "call-corp-orphaned");
          } else {
            const stage = numField(h, call, "corpStage", "player.activeCall.corpStage", { fallback: 0, min: 0, max: 2, int: true, code: "stage" })!;
            const expectedKey = stage === 2 ? "corp_boss" : stage === 1 ? "corp_insider" : "corp_gate";
            if (key !== expectedKey) { call.personaKey = expectedKey; h.add("player.activeCall.personaKey", "call-corp-script"); }
          }
        } else if (key === "corp_gate" || key === "corp_insider" || key === "corp_boss") {
          clearCall = true; h.add("player.activeCall.corpId", "call-corp-missing");
        }
        if (!clearCall && has(call, "duoWith")) {
          const duo = parseNumber(call.duoWith);
          if (duo === undefined || !ctx.playerIds.has(Math.trunc(duo)) || Math.trunc(duo) === ctx.playerId) {
            deleteKey(h, call, "duoWith", "player.activeCall.duoWith", "reference-orphaned");
            deleteKey(h, call, "duoSplit", "player.activeCall.duoSplit", "reference-orphaned");
          } else {
            if (call.duoWith !== Math.trunc(duo)) { call.duoWith = Math.trunc(duo); h.add("player.activeCall.duoWith", "reference-type"); }
            numField(h, call, "duoSplit", "player.activeCall.duoSplit", { fallback: 30, min: 5, max: 60, code: "split" });
          }
        }
        if (!clearCall) {
          if (has(call, "handoffBonus")) boolField(h, call, "handoffBonus", "player.activeCall.handoffBonus", false);
          if (has(call, "lookoutBy")) strField(h, call, "lookoutBy", "player.activeCall.lookoutBy", { fallback: "", max: 40 });
          if (has(call, "recoverUsed")) boolField(h, call, "recoverUsed", "player.activeCall.recoverUsed", false);
          if (has(call, "traps")) numField(h, call, "traps", "player.activeCall.traps", { fallback: 0, min: 0, int: true, code: "count" });
          if (has(call, "fxDone")) boolField(h, call, "fxDone", "player.activeCall.fxDone", false);
          if (has(call, "nameOverride")) strField(h, call, "nameOverride", "player.activeCall.nameOverride", { fallback: "", nonempty: false });
          if (has(call, "maxSusp")) numField(h, call, "maxSusp", "player.activeCall.maxSusp", { fallback: call.susp as number, min: 0, max: 100, code: "meter" });
          if (has(call, "usedFreeTextFinal")) boolField(h, call, "usedFreeTextFinal", "player.activeCall.usedFreeTextFinal", false);
          if (has(call, "stanceFlavor")) strField(h, call, "stanceFlavor", "player.activeCall.stanceFlavor", { fallback: "" });
          if (has(call, "bigotMeter")) numField(h, call, "bigotMeter", "player.activeCall.bigotMeter", { fallback: 0, min: 0, int: true, code: "count" });
          if (has(call, "bigotRanted")) boolField(h, call, "bigotRanted", "player.activeCall.bigotRanted", false);
          if (has(call, "freeReplies")) cleanStringArray(h, call, "freeReplies", "player.activeCall.freeReplies", { cap: 40, keepLast: true });
          if (has(call, "freeTrustGained")) numField(h, call, "freeTrustGained", "player.activeCall.freeTrustGained", { fallback: 0, min: 0, max: 12, code: "meter" });
        }
      }
    }
    if (p.status === "jailed" || p.status === "lifer") { clearCall = true; h.add("player.activeCall", "call-while-inside"); }
    if (clearCall) p.activeCall = null;
  } else if (!has(p, "activeCall")) { p.activeCall = null; h.add("player.activeCall", "object-missing"); }

  const regulars = recField(h, p, "regulars", "player.regulars");
  for (const [key, raw] of Object.entries(regulars)) {
    const path = `player.regulars.${key}`;
    if (personaBeats(key) === undefined || !isRec(raw)) { delete regulars[key]; h.add(path, "reference-orphaned"); continue; }
    numField(h, raw, "trust", `${path}.trust`, { fallback: 0, min: 0, max: 100, code: "meter" });
    numField(h, raw, "closes", `${path}.closes`, { fallback: 0, min: 0, int: true, code: "count" });
    numField(h, raw, "lastDay", `${path}.lastDay`, { fallback: 0, min: 0, max: ctx.day, int: true, code: "day" });
    if (has(raw, "lastPay")) numField(h, raw, "lastPay", `${path}.lastPay`, { fallback: 0, min: 0, code: "money" });
  }

  const crewRaw = arrayField(h, p, "crew", "player.crew");
  const crew: unknown[] = [];
  const crewSeen = new Set<string>();
  for (const item of crewRaw) {
    if (!isRec(item) || typeof item.coworkerId !== "string" || item.coworkerId === "" || crewSeen.has(item.coworkerId)) {
      if (isRec(item) && typeof item.coworkerId === "string" && crewSeen.has(item.coworkerId)) h.add("player.crew", "duplicate-member");
      continue;
    }
    crewSeen.add(item.coworkerId);
    numField(h, item, "loyalty", "player.crew.loyalty", { fallback: 50, min: 0, max: 100, code: "meter" });
    numField(h, item, "wage", "player.crew.wage", { fallback: 0, min: 0, code: "money" });
    crew.push(item);
  }
  setArray(h, p, "crew", "player.crew", crew, "array-cleaned");

  if (p.blocId !== null && p.blocId !== undefined) {
    if (typeof p.blocId !== "string" || !BLOC_IDS.has(p.blocId)) { p.blocId = null; h.add("player.blocId", "reference-orphaned"); }
  } else if (!has(p, "blocId")) { p.blocId = null; h.add("player.blocId", "reference-missing"); }

  const center = recField(h, p, "center", "player.center");
  numField(h, center, "stage", "player.center.stage", { fallback: 0, min: 0, max: 4, int: true, code: "stage" });
  cleanStringArray(h, center, "pieces", "player.center.pieces", { valid: CENTER_PIECE_IDS });
  cleanStringArray(h, center, "staff", "player.center.staff", { dedupe: true });
  strField(h, center, "name", "player.center.name", { fallback: "", max: 40 });
  boolField(h, center, "independent", "player.center.independent", false);
  if (center.independent === true && center.stage === 0) {
    center.independent = false; h.add("player.center.independent", "independent-without-center");
  }

  cleanStringArray(h, p, "lifestyle", "player.lifestyle", { valid: LIFESTYLE_IDS, dedupe: true });
  cleanStringArray(h, p, "titles", "player.titles");
  numField(h, p, "lawyerTier", "player.lawyerTier", { fallback: 0, min: 0, max: 3, int: true, code: "tier" });
  boolField(h, p, "fixerAccess", "player.fixerAccess", false);
  boolField(h, p, "hasInsurance", "player.hasInsurance", false);
  cleanStringArray(h, p, "confiscated", "player.confiscated", { dedupe: true });
  numField(h, p, "graceDays", "player.graceDays", { fallback: 0, min: 0, max: 3, int: true, code: "days" });
  numField(h, p, "whisperLeft", "player.whisperLeft", { fallback: 2, min: 0, max: 2, int: true, code: "count" });

  if (p.duoInvite !== null && p.duoInvite !== undefined) {
    if (!isRec(p.duoInvite)) { p.duoInvite = null; h.add("player.duoInvite", "object-invalid"); }
    else {
      const inv = p.duoInvite;
      const from = parseNumber(inv.fromId);
      if (from === undefined || !ctx.playerIds.has(Math.trunc(from)) || Math.trunc(from) === ctx.playerId) {
        p.duoInvite = null; h.add("player.duoInvite.fromId", "reference-orphaned");
      } else {
        if (inv.fromId !== Math.trunc(from)) { inv.fromId = Math.trunc(from); h.add("player.duoInvite.fromId", "reference-type"); }
        strField(h, inv, "fromName", "player.duoInvite.fromName", { fallback: ctx.playerNames?.get(Math.trunc(from)) ?? "", max: 40 });
        numField(h, inv, "split", "player.duoInvite.split", { fallback: 30, min: 5, max: 60, code: "split" });
        if (has(inv, "day")) numField(h, inv, "day", "player.duoInvite.day", { fallback: ctx.day, min: 0, max: ctx.day, int: true, code: "day" });
      }
    }
  } else if (!has(p, "duoInvite")) { p.duoInvite = null; h.add("player.duoInvite", "object-missing"); }

  const loansRaw = arrayField(h, p, "loans", "player.loans");
  const loans: unknown[] = [];
  const loanIds = new Set<number>();
  for (const item of loansRaw) {
    if (!isRec(item)) continue;
    const id = parseNumber(item.id);
    const other = parseNumber(item.otherId);
    if (id === undefined || !Number.isFinite(id) || loanIds.has(Math.trunc(id))) { h.add("player.loans.id", "duplicate-id"); continue; }
    if (other === undefined || !ctx.playerIds.has(Math.trunc(other)) || Math.trunc(other) === ctx.playerId) { h.add("player.loans.otherId", "reference-orphaned"); continue; }
    loanIds.add(Math.trunc(id)); if (item.id !== Math.trunc(id)) item.id = Math.trunc(id);
    if (item.otherId !== Math.trunc(other)) item.otherId = Math.trunc(other);
    strField(h, item, "otherName", "player.loans.otherName", { fallback: ctx.playerNames?.get(Math.trunc(other)) ?? "", max: 40 });
    const amount = numField(h, item, "amount", "player.loans.amount", { fallback: 0, min: 0, code: "money" })!;
    numField(h, item, "dueDay", "player.loans.dueDay", { fallback: ctx.day, min: 0, int: true, code: "day" });
    enumField(h, item, "dir", "player.loans.dir", ["owe", "owed", "pending"] as const, "owe");
    if (amount <= 0) continue;
    loans.push(item);
  }
  setArray(h, p, "loans", "player.loans", loans, "array-cleaned");

  const stance = recField(h, p, "stance", "player.stance");
  for (const [key, v] of Object.entries(stance)) {
    const n = parseNumber(v);
    if (n === undefined || !Number.isFinite(n)) { delete stance[key]; h.add(`player.stance.${key}`, "number-invalid"); continue; }
    let orphan = false;
    if (key.startsWith("p:")) {
      const id = parseNumber(key.slice(2));
      orphan = id === undefined || !ctx.playerIds.has(Math.trunc(id));
    } else if (key.startsWith("cw:")) orphan = !COWORKER_IDS.has(key.slice(3));
    else if (key.startsWith("flipready:") || key.startsWith("corpstage:") || key.startsWith("insidershort:")) {
      orphan = !CORP_MAP[key.split(":")[1] ?? ""];
    } else if (key === "heatbuddy") {
      orphan = !ctx.playerIds.has(Math.trunc(n)) || Math.trunc(n) === ctx.playerId;
    } else if (COWORKER_IDS.has(key)) {
      // direct coworker stance
    }
    if (orphan) { delete stance[key]; h.add(`player.stance.${key}`, "reference-orphaned"); continue; }
    let clean = n;
    if (key.startsWith("p:") || key.startsWith("cw:") || COWORKER_IDS.has(key)) clean = clamp(n, -50, 100);
    if (key === "cousinOwed" || key === "cousinDue") clean = Math.max(0, n);
    if (stance[key] !== clean) { stance[key] = clean; h.add(`player.stance.${key}`, "number-normalized"); }
  }

  const receiptsRaw = arrayField(h, p, "receipts", "player.receipts");
  const receipts: unknown[] = [];
  for (const item of receiptsRaw) {
    if (!isRec(item)) continue;
    strField(h, item, "text", "player.receipts.text", { fallback: "" });
    numField(h, item, "day", "player.receipts.day", { fallback: ctx.day, min: 1, max: ctx.day, int: true, code: "day" });
    receipts.push(item);
  }
  setArray(h, p, "receipts", "player.receipts", receipts, "array-cleaned");

  const stats = recField(h, p, "stats", "player.stats");
  const statTpl = tpl.stats as Rec;
  for (const key of Object.keys(statTpl)) {
    const isCount = key !== "earned" && key !== "biggestBag";
    numField(h, stats, key, `player.stats.${key}`, {
      fallback: typeof statTpl[key] === "number" ? statTpl[key] : 0,
      min: key === "daysPlayed" ? 1 : 0,
      int: isCount,
      code: isCount ? "count" : "money",
    });
  }

  numField(h, p, "seasonEarned", "player.seasonEarned", { fallback: 0, min: 0, code: "money" });
  if (has(p, "seasonCaptures")) numField(h, p, "seasonCaptures", "player.seasonCaptures", { fallback: 0, min: 0, int: true, code: "count" });
  if (has(p, "seasonRugPulls")) numField(h, p, "seasonRugPulls", "player.seasonRugPulls", { fallback: 0, min: 0, int: true, code: "count" });
  const endedSeason = numField(h, p, "endedSeason", "player.endedSeason", { fallback: 0, min: 0, int: true, code: "season" })!;
  if (endedSeason >= ctx.season && ctx.season > 1) { p.endedSeason = ctx.season - 1; h.add("player.endedSeason", "season-future"); }
  else if (endedSeason > 0 && ctx.season === 1) { p.endedSeason = 0; h.add("player.endedSeason", "season-future"); }
  numField(h, p, "momThreadDay", "player.momThreadDay", { fallback: 0, min: 0, max: ctx.day, int: true, code: "day" });
  numField(h, p, "journalistTalked", "player.journalistTalked", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, p, "appealFund", "player.appealFund", { fallback: 0, min: 0, code: "money" });

  cleanStringArray(h, p, "evidence", "player.evidence", { cap: 12 });
  const notes = recField(h, p, "notes", "player.notes");
  for (const [key, v] of Object.entries(notes)) {
    if (typeof v !== "string") { delete notes[key]; h.add(`player.notes.${key}`, "string-invalid"); }
    else if (v.length > 140) { notes[key] = v.slice(0, 140); h.add(`player.notes.${key}`, "string-length"); }
  }
  const pendingRaw = arrayField(h, p, "pendingOffshore", "player.pendingOffshore");
  const pending: unknown[] = [];
  for (const item of pendingRaw) {
    if (!isRec(item) || typeof item.jur !== "string" || !(item.jur in JURISDICTIONS)) continue;
    const amount = numField(h, item, "amount", "player.pendingOffshore.amount", { fallback: 0, min: 0, code: "money" })!;
    numField(h, item, "landDay", "player.pendingOffshore.landDay", { fallback: ctx.day + 1, min: 1, int: true, code: "day" });
    if (amount <= 0) continue;
    pending.push(item);
  }
  setArray(h, p, "pendingOffshore", "player.pendingOffshore", pending, "array-cleaned");

  enumField(h, p, "difficulty", "player.difficulty", ["casual", "standard", "shark"] as const, "standard");
  if (p.pendingDifficulty !== null && p.pendingDifficulty !== undefined) {
    if (typeof p.pendingDifficulty !== "string" || !["casual", "standard", "shark"].includes(p.pendingDifficulty)) {
      p.pendingDifficulty = null; h.add("player.pendingDifficulty", "enum-invalid");
    }
  } else if (!has(p, "pendingDifficulty")) { p.pendingDifficulty = null; h.add("player.pendingDifficulty", "enum-missing"); }

  const skills = recField(h, p, "skills", "player.skills");
  for (const [id, v] of Object.entries(skills)) {
    if (!SKILL_IDS.has(id)) { delete skills[id]; h.add(`player.skills.${id}`, "reference-orphaned"); continue; }
    const n = parseNumber(v);
    const clean = n === undefined || !Number.isFinite(n) ? 0 : clamp(Math.trunc(n), 0, 5);
    if (skills[id] !== clean) { skills[id] = clean; h.add(`player.skills.${id}`, "level-normalized"); }
  }
  numField(h, p, "skillPoints", "player.skillPoints", { fallback: 0, min: 0, int: true, code: "count" });
  const upgrades = recField(h, p, "upgrades", "player.upgrades");
  for (const [id, v] of Object.entries(upgrades)) {
    if (!UPGRADE_IDS.has(id)) { delete upgrades[id]; h.add(`player.upgrades.${id}`, "reference-orphaned"); continue; }
    const n = parseNumber(v);
    const clean = n === undefined || !Number.isFinite(n) ? 0 : clamp(Math.trunc(n), 0, 5);
    if (upgrades[id] !== clean) { upgrades[id] = clean; h.add(`player.upgrades.${id}`, "level-normalized"); }
  }
  cleanStringArray(h, p, "utils", "player.utils", { valid: UTIL_IDS, dedupe: true });
  boolField(h, p, "voiceModOn", "player.voiceModOn", false);
  if (p.voiceModOn === true && !(p.utils as string[]).includes("voicechanger")) {
    p.voiceModOn = false; h.add("player.voiceModOn", "voicemod-not-installed");
  }
  cleanStringArray(h, p, "ringtones", "player.ringtones", { valid: RINGTONE_IDS, dedupe: true });
  if (!(p.ringtones as string[]).includes("default")) {
    p.ringtones = ["default", ...(p.ringtones as string[])];
    h.add("player.ringtones", "default-missing");
  }
  if (typeof p.ringtone !== "string" || !(p.ringtones as string[]).includes(p.ringtone)) {
    p.ringtone = "default"; h.add("player.ringtone", "reference-orphaned");
  }

  numField(h, p, "burnersSeason", "player.burnersSeason", { fallback: 0, min: 0, max: 3, int: true, code: "burner-count" });
  const burnerSeason = numField(h, p, "burnerSeason", "player.burnerSeason", { fallback: 0, min: 0, int: true, code: "season" })!;
  if (burnerSeason > ctx.season) { p.burnerSeason = ctx.season; h.add("player.burnerSeason", "season-future"); }
  // The starter bundle grants exactly one stocked burner, once. A larger
  // stock is therefore provably corrupt; a stocked burner with the reward
  // unmarked is a partially saved grant, so the reward is marked to keep
  // the bundle exactly-once without taking the burner away.
  numField(h, p, "burnerStock", "player.burnerStock", { fallback: 0, min: 0, max: 1, int: true, code: "burner-stock" });
  boolField(h, p, "tutorialDone", "player.tutorialDone", false);
  if ((p.burnerStock as number) > 0 && p.tutorialDone !== true) {
    p.tutorialDone = true; h.add("player.tutorialDone", "starter-bundle-partial");
  }

  const chimeSeason = numField(h, p, "chimeCushionSeason", "player.chimeCushionSeason", { fallback: 0, min: 0, int: true, code: "season" })!;
  if (chimeSeason > ctx.season) { p.chimeCushionSeason = 0; h.add("player.chimeCushionSeason", "season-future"); }
  if (p.lastRecap !== null && p.lastRecap !== undefined) {
    if (!isRec(p.lastRecap)) { p.lastRecap = null; h.add("player.lastRecap", "object-invalid"); }
    else {
      const r = p.lastRecap;
      numField(h, r, "earned", "player.lastRecap.earned", { fallback: 0, min: 0, code: "money" });
      numField(h, r, "calls", "player.lastRecap.calls", { fallback: 0, min: 0, int: true, code: "count" });
      numField(h, r, "heatDelta", "player.lastRecap.heatDelta", { fallback: 0, min: 0, max: 100, code: "meter" });
      strField(h, r, "marketMove", "player.lastRecap.marketMove", { fallback: "flat", nonempty: true });
      numField(h, r, "day", "player.lastRecap.day", { fallback: ctx.day, min: 1, max: ctx.day, int: true, code: "day" });
    }
  } else if (!has(p, "lastRecap")) { p.lastRecap = null; h.add("player.lastRecap", "object-missing"); }
  cleanStringArray(h, p, "legacyPerks", "player.legacyPerks", { dedupe: true, cap: 3 });

  enumField(h, p, "silasState", "player.silasState", ["", "caught", "robbed", "reclaimed", "half"] as const, "");
  numField(h, p, "silasStolen", "player.silasStolen", { fallback: 0, min: 0, code: "money" });
  enumField(h, p, "margaret", "player.margaret", ["", "closed", "refunded", "doubled", "hungup"] as const, "");
  const callbackDue = numField(h, p, "callbackDue", "player.callbackDue", { fallback: 0, min: 0, int: true, code: "day" })!;
  if (callbackDue > 0 && callbackDue < ctx.day && p.margaret === "closed") {
    p.callbackDue = ctx.day; h.add("player.callbackDue", "callback-stuck");
  }
  const danDue = numField(h, p, "danDue", "player.danDue", { fallback: 0, min: 0, int: true, code: "day" })!;
  if (danDue > 0 && danDue < ctx.day) { p.danDue = ctx.day; h.add("player.danDue", "callback-stuck"); }
  boolField(h, p, "ricoUnlocked", "player.ricoUnlocked", false);
  const decoySeason = numField(h, p, "decoySeason", "player.decoySeason", { fallback: 0, min: 0, int: true, code: "season" })!;
  if (decoySeason > ctx.season) { p.decoySeason = 0; h.add("player.decoySeason", "season-future"); }
  numField(h, p, "pleaRounds", "player.pleaRounds", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, p, "pleaOffer", "player.pleaOffer", { fallback: 0, min: 0, max: 50, code: "percent" });
  const subpoenaDay = numField(h, p, "subpoenaDay", "player.subpoenaDay", { fallback: 0, min: 0, int: true, code: "day" })!;
  if (subpoenaDay > ctx.day) { p.subpoenaDay = ctx.day; h.add("player.subpoenaDay", "day-future"); }

  if (p.poach !== null && p.poach !== undefined) {
    if (!isRec(p.poach) || typeof p.poach.coworkerId !== "string" || !(p.crew as Rec[]).some((c) => c.coworkerId === (p.poach as Rec).coworkerId)) {
      p.poach = null; h.add("player.poach", "reference-orphaned");
    } else {
      numField(h, p.poach, "offer", "player.poach.offer", { fallback: 0, min: 0, code: "money" });
      numField(h, p.poach, "day", "player.poach.day", { fallback: ctx.day, min: 1, max: ctx.day, int: true, code: "day" });
    }
  } else if (!has(p, "poach")) { p.poach = null; h.add("player.poach", "object-missing"); }

  if (p.openHouse !== null && p.openHouse !== undefined) {
    if (!isRec(p.openHouse)) { p.openHouse = null; h.add("player.openHouse", "object-invalid"); }
    else {
      const cand = p.openHouse;
      const name = strField(h, cand, "name", "player.openHouse.name", { fallback: "", nonempty: true });
      strField(h, cand, "trait", "player.openHouse.trait", { fallback: "" });
      boolField(h, cand, "plant", "player.openHouse.plant", false);
      const wage = numField(h, cand, "wage", "player.openHouse.wage", { fallback: 0, min: 0, code: "money" })!;
      if (!name || wage <= 0) { p.openHouse = null; h.add("player.openHouse", "candidate-invalid"); }
    }
  } else if (!has(p, "openHouse")) { p.openHouse = null; h.add("player.openHouse", "object-missing"); }

  const staffVerticals = recField(h, p, "staffVerticals", "player.staffVerticals");
  for (const [id, v] of Object.entries(staffVerticals)) {
    if (typeof v !== "string") { delete staffVerticals[id]; h.add(`player.staffVerticals.${id}`, "string-invalid"); }
  }

  if (p.contractActive !== null && p.contractActive !== undefined) {
    if (!isRec(p.contractActive) || !CONTRACT_POOL.some((c) => c.kind === (p.contractActive as Rec).kind)) {
      p.contractActive = null; h.add("player.contractActive", "contract-invalid");
    } else {
      const c = p.contractActive;
      strField(h, c, "desc", "player.contractActive.desc", { fallback: "", nonempty: true });
      numField(h, c, "n", "player.contractActive.n", { fallback: 1, min: 1, int: true, code: "count" });
      numField(h, c, "progress", "player.contractActive.progress", { fallback: 0, min: 0, int: true, code: "count" });
      numField(h, c, "reward", "player.contractActive.reward", { fallback: 0, min: 0, code: "money" });
      strField(h, c, "client", "player.contractActive.client", { fallback: "", nonempty: true });
    }
  } else if (!has(p, "contractActive")) { p.contractActive = null; h.add("player.contractActive", "object-missing"); }

  numField(h, p, "yogurt", "player.yogurt", { fallback: 0, min: 0, int: true, code: "count" });
  enumField(h, p, "endedKind", "player.endedKind", ["", "retired", "legit", "disappeared", "sold"] as const, "");
  const corpIds = new Set(CORPS.map((c) => c.id));
  cleanStringArray(h, p, "insiderFlips", "player.insiderFlips", { valid: corpIds, dedupe: true });
  cleanStringArray(h, p, "insiderShorted", "player.insiderShorted", { valid: corpIds, dedupe: true });

  const vex = recField(h, p, "vex", "player.vex");
  const vexTpl = tpl.vex as Rec;
  for (const key of Object.keys(vexTpl)) {
    if (!has(vex, key) || vex[key] === undefined) { vex[key] = vexTpl[key]; h.add(`player.vex.${key}`, "field-missing"); }
  }
  numField(h, vex, "called", "player.vex.called", { fallback: 0, min: 0, int: true, code: "count" });
  numField(h, vex, "right", "player.vex.right", { fallback: 0, min: 0, max: vex.called as number, int: true, code: "count" });
  const lastTip = numField(h, vex, "lastTipDay", "player.vex.lastTipDay", { fallback: 0, min: 0, int: true, code: "day" })!;
  if (lastTip > ctx.day) { vex.lastTipDay = 0; h.add("player.vex.lastTipDay", "day-future"); }
  if (typeof vex.pendingSym !== "string" || (vex.pendingSym !== "" && !ctx.marketKeys.has(vex.pendingSym))) {
    vex.pendingSym = ""; h.add("player.vex.pendingSym", "reference-orphaned");
  }
  const pendingDir = parseNumber(vex.pendingDir);
  const cleanDir = pendingDir === undefined ? 0 : Math.sign(Math.trunc(pendingDir));
  if (vex.pendingDir !== cleanDir) { vex.pendingDir = cleanDir; h.add("player.vex.pendingDir", "direction-normalized"); }
  numField(h, vex, "pendingDay", "player.vex.pendingDay", { fallback: 0, min: 0, int: true, code: "day" });
  numField(h, vex, "pendingPrice", "player.vex.pendingPrice", { fallback: 0, min: 0, code: "price" });

  cleanStringArray(h, p, "momTopics", "player.momTopics", {
    valid: new Set(["food", "sleep", "work", "money", "health", "home", "love", "jail"]), dedupe: true,
  });
  const chatMem = recField(h, p, "chatMem", "player.chatMem");
  for (const [key, raw] of Object.entries(chatMem)) {
    const path = `player.chatMem.${key}`;
    if (!(key === "mom" || key === "sal" || COWORKER_IDS.has(key)) || !isRec(raw)) {
      delete chatMem[key]; h.add(path, "reference-orphaned"); continue;
    }
    cleanStringArray(h, raw, "used", `${path}.used`, { cap: 150, keepLast: true });
    strField(h, raw, "pending", `${path}.pending`, { fallback: "" });
    cleanStringArray(h, raw, "covered", `${path}.covered`, { dedupe: true });
  }
  enumField(h, p, "restChoice", "player.restChoice", ["", "sleep", "oil", "mom"] as const, "");
  numField(h, p, "challengeProgress", "player.challengeProgress", { fallback: 0, min: 0, code: "count" });
  const challengeDone = numField(h, p, "challengeDoneDay", "player.challengeDoneDay", { fallback: 0, min: 0, int: true, code: "day" })!;
  if (challengeDone > ctx.day) { p.challengeDoneDay = 0; h.add("player.challengeDoneDay", "day-future"); }
  numField(h, p, "leadVotes", "player.leadVotes", { fallback: 0, min: 0, int: true, code: "count" });

  return { state: p as unknown as PlayerState, repairs: h.repairs };
}

function crossHeal(
  world: WorldState,
  states: Map<number, PlayerState>,
  healthyActiveIds: readonly number[],
  activeMembershipIds: ReadonlySet<number>,
): RepairRecord[] {
  const h = new Healer("world");
  const w = world as unknown as Rec;

  // Insurance membership and the operator flag are written by the same verb
  // into two documents; a split save can leave either half behind. Union
  // preserves a purchased benefit instead of deleting it.
  const members = new Set(world.insuranceMembers);
  for (const [id, state] of states) {
    if (state.hasInsurance && !members.has(id)) {
      members.add(id);
      h.add("world.insuranceMembers", "insurance-membership-restored");
    } else if (!state.hasInsurance && members.has(id)) {
      state.hasInsurance = true;
      const ph = new Healer("player", id);
      ph.add("player.hasInsurance", "insurance-flag-restored");
      h.absorb(ph);
    }
  }
  const memberList = [...members].sort((a, b) => a - b);
  if (memberList.length !== world.insuranceMembers.length || memberList.some((id, i) => id !== world.insuranceMembers[i])) {
    world.insuranceMembers = memberList;
  }

  // Insider flips likewise span the world and operator documents.
  for (const state of states.values()) {
    for (const corpId of state.insiderFlips) {
      const corp = world.corps[corpId];
      if (corp && !corp.flipped) {
        corp.flipped = true;
        h.add(`world.corps.${corpId}.flipped`, "insider-flip-restored");
      }
    }
  }

  // One live call per persona across the shared pool. A duplicated call
  // document keeps the pool owner's call (or the earliest) and clears the
  // copy, which is the only way the shared persona can proceed.
  const callsByPersona = new Map<string, { id: number; state: PlayerState }[]>();
  for (const [id, state] of states) {
    // A removed operator's call document is preserved, but it no longer
    // owns the shared persona: counting it here re-locked the pool (and
    // kept extending the lock) forever after a mid-call removal.
    if (!state.activeCall || !healthyActiveIds.includes(id)) continue;
    const list = callsByPersona.get(state.activeCall.personaKey) ?? [];
    list.push({ id, state });
    callsByPersona.set(state.activeCall.personaKey, list);
  }
  for (const [key, list] of callsByPersona) {
    if (list.length < 2) continue;
    const busyBy = world.pool[key]?.busyBy;
    const keeper = list.find((x) => x.id === busyBy)
      ?? [...list].sort((a, b) => (a.state.activeCall!.startedMin - b.state.activeCall!.startedMin) || (a.id - b.id))[0]!;
    for (const entry of list) {
      if (entry.id === keeper.id) continue;
      entry.state.activeCall = null;
      const ph = new Healer("player", entry.id);
      ph.add("player.activeCall", "call-duplicate-cleared");
      h.absorb(ph);
    }
  }
  for (const [key, pool] of Object.entries(world.pool)) {
    const caller = [...states.entries()].find(([id, s]) => healthyActiveIds.includes(id) && s.activeCall?.personaKey === key);
    const desiredBusyBy = caller ? caller[0] : null;
    if (pool.busyBy !== desiredBusyBy) {
      pool.busyBy = desiredBusyBy;
      h.add(`world.pool.${key}.busyBy`, "busy-owner-restored");
    }
    // A live call owns the persona until it ends. Restoring the owner
    // without a future expiry would oscillate: the pool pass clears a
    // stale lock, this pass restores it, and the next heal repeats both.
    if (caller && pool.busyUntil <= world.clockMin) {
      pool.busyUntil = Math.max(caller[1].activeCall!.startedMin + 45, world.clockMin + 45);
      h.add(`world.pool.${key}.busyUntil`, "busy-until-restored");
    }
  }

  // A player coin has one owner. Duplicate coinSym claims keep the market
  // asset's recorded owner (or the earliest operator) and clear the rest.
  const coinClaims = new Map<string, number[]>();
  for (const [id, state] of states) {
    if (!state.coinSym) continue;
    const list = coinClaims.get(state.coinSym) ?? [];
    list.push(id);
    coinClaims.set(state.coinSym, list);
  }
  for (const [sym, ids] of coinClaims) {
    if (ids.length < 2) continue;
    const owner = world.market[sym]?.ownerId;
    const keeper = owner !== undefined && ids.includes(owner) ? owner : Math.min(...ids);
    for (const id of ids) {
      if (id === keeper) continue;
      states.get(id)!.coinSym = null;
      const ph = new Healer("player", id);
      ph.add("player.coinSym", "coin-owner-duplicate");
      h.absorb(ph);
    }
  }

  // Auction escrow: an incoherent auction or a bid from an operator who is
  // no longer active refunds the readable bids instead of stranding them.
  if (world.auction) {
    const auction = world.auction as unknown as Rec;
    const personaOk = typeof auction.personaKey === "string" && !!PERSONA_MAP[auction.personaKey];
    const bids = isRec(auction.bids) ? auction.bids : {};
    if (!personaOk) {
      for (const [pid, amount] of Object.entries(bids)) {
        const id = parseNumber(pid); const amt = parseNumber(amount);
        if (id !== undefined && amt !== undefined && Number.isFinite(amt) && amt > 0) {
          const state = states.get(Math.trunc(id));
          if (state) state.balance += amt;
        }
      }
      world.auction = null;
      h.add("world.auction", "auction-escrow-refunded");
    } else {
      for (const [pid, amount] of Object.entries(bids)) {
        const id = parseNumber(pid);
        if (id === undefined || activeMembershipIds.has(Math.trunc(id))) continue;
        const amt = parseNumber(amount);
        const state = states.get(Math.trunc(id));
        if (state && amt !== undefined && Number.isFinite(amt) && amt > 0) state.balance += amt;
        delete bids[pid];
        h.add("world.auction.bids", "bidder-inactive-refunded");
      }
    }
  }

  // A bounty whose target document is gone can never be claimed; refund the
  // poster when their document is readable.
  const bounties: typeof world.bounties = [];
  for (const bounty of world.bounties) {
    if (!states.has(bounty.targetId) && !bounty.claimedBy) {
      const poster = states.get(bounty.posterId);
      if (poster) poster.balance += bounty.amount;
      h.add("world.bounties", "bounty-target-orphaned");
      continue;
    }
    bounties.push(bounty);
  }
  if (bounties.length !== world.bounties.length) world.bounties = bounties;

  // Listings from unreadable operators can never complete a sale.
  const services = world.services.filter((s) => states.has(s.sellerId));
  if (services.length !== world.services.length) {
    world.services = services;
    h.add("world.services", "seller-unreadable");
  }

  // Bail rotation is a duty roster: exactly the healthy active operators,
  // in membership order, with no duplicates.
  const rotation = world.bailRotation.filter((id) => healthyActiveIds.includes(id));
  for (const id of healthyActiveIds) if (!rotation.includes(id)) rotation.push(id);
  if (rotation.length !== world.bailRotation.length || rotation.some((id, i) => id !== world.bailRotation[i])) {
    world.bailRotation = rotation;
    h.add("world.bailRotation", "rotation-restored");
  }

  for (const [id, state] of states) {
    if (state.duoInvite && !states.has(state.duoInvite.fromId)) {
      state.duoInvite = null;
      const ph = new Healer("player", id);
      ph.add("player.duoInvite", "reference-unreadable");
      h.absorb(ph);
    }
    if (state.activeCall?.duoWith !== undefined && !states.has(state.activeCall.duoWith)) {
      delete state.activeCall.duoWith;
      delete state.activeCall.duoSplit;
      const ph = new Healer("player", id);
      ph.add("player.activeCall.duoWith", "reference-unreadable");
      h.absorb(ph);
    }
  }

  void w;
  return h.repairs;
}

export interface RoomLike {
  id: number;
  code: string;
  hostPlayerId: number | null;
  phase: string;
  pace: number;
  seasonLength: number;
  world: unknown;
  eventSeq: number;
  createdAt: Date;
}
export interface PlayerLike {
  id: number;
  roomId: number;
  token: string;
  isHost: number;
  removed: number;
  state: unknown;
  lastSeenSeq: number;
  lastSeenAt: Date;
  joinedAt: Date;
}

export interface HealedRoom {
  world: WorldState | null;
  states: Map<number, PlayerState>;
  healthyPlayers: PlayerLike[];
  healthyActiveIds: number[];
  activeMembershipCount: number;
  repairs: RepairRecord[];
  unrepairable: RepairRecord[];
  fatal?: string;
}

function parseDocument(raw: unknown): { value: unknown; ok: boolean } {
  if (typeof raw !== "string") return { value: raw, ok: true };
  try { return { value: JSON.parse(raw) as unknown, ok: true }; }
  catch { return { value: null, ok: false }; }
}

function normalizeFlag(h: Healer, row: PlayerLike, key: "isHost" | "removed") {
  const raw = row[key] as unknown;
  const clean = raw === 1 || raw === true || raw === "1" || raw === "true" || (typeof raw === "number" && raw !== 0) ? 1 : 0;
  if (row[key] !== clean) { row[key] = clean; h.add(`membership.${key}`, "flag-normalized"); }
}
function normalizeDate(h: Healer, row: PlayerLike, key: "lastSeenAt" | "joinedAt") {
  const raw = row[key] as unknown;
  let ms: number | undefined;
  if (raw instanceof Date) ms = raw.getTime();
  else if (typeof raw === "number" || typeof raw === "string") ms = new Date(raw).getTime();
  if (ms === undefined || !Number.isFinite(ms) || ms < 0) {
    row[key] = new Date(0);
    h.add(`membership.${key}`, "date-invalid");
  } else if (!(raw instanceof Date)) {
    row[key] = new Date(ms);
    h.add(`membership.${key}`, "date-type");
  }
}

export function healRoomDocuments(
  room: RoomLike,
  players: PlayerLike[],
  opts: { now: number; maxSeq?: number; knownPlayerIds?: ReadonlySet<number>; activeMembershipIds?: ReadonlySet<number> },
): HealedRoom {
  const repairs: RepairRecord[] = [];
  const unrepairable: RepairRecord[] = [];
  const roomH = new Healer("room");

  const code = typeof room.code === "string" ? room.code.trim().toUpperCase() : "";
  if (code !== room.code) { room.code = code; roomH.add("room.code", "code-normalized"); }
  if (!/^[A-Z0-9]{4,8}$/.test(code)) {
    unrepairable.push({ scope: "room", path: "room.code", code: "fatal-code" });
    return { world: null, states: new Map(), healthyPlayers: [], healthyActiveIds: [], activeMembershipCount: 0, repairs: roomH.repairs, unrepairable, fatal: "room-code" };
  }
  if (!["lobby", "live", "paused", "ended"].includes(room.phase)) {
    room.phase = "lobby"; roomH.add("room.phase", "phase-invalid");
  }
  const pace = parseNumber(room.pace);
  const cleanPace = pace === undefined || !Number.isFinite(pace) ? 1 : clamp(pace, 0.25, 4);
  if (room.pace !== cleanPace) { room.pace = cleanPace; roomH.add("room.pace", "pace-normalized"); }
  const seasonLength = parseNumber(room.seasonLength);
  const cleanSeasonLength = seasonLength === undefined || !Number.isFinite(seasonLength)
    ? SEASON_MIN : clamp(Math.trunc(seasonLength), SEASON_MIN, SEASON_MAX);
  if (room.seasonLength !== cleanSeasonLength) { room.seasonLength = cleanSeasonLength; roomH.add("room.seasonLength", "season-length-normalized"); }
  const eventSeq = parseNumber(room.eventSeq);
  let cleanSeq = eventSeq === undefined || !Number.isFinite(eventSeq) ? 0 : Math.max(0, Math.trunc(eventSeq));
  if (opts.maxSeq !== undefined) cleanSeq = Math.max(cleanSeq, Math.trunc(opts.maxSeq));
  if (room.eventSeq !== cleanSeq) { room.eventSeq = cleanSeq; roomH.add("room.eventSeq", "sequence-restored"); }
  repairs.push(...roomH.repairs);

  // Membership rows: duplicates and dangling rows are excluded from the
  // playable room without deleting their stored documents.
  const membership: PlayerLike[] = [];
  const seenIds = new Set<number>();
  const seenTokens = new Set<string>();
  for (const row of players) {
    const mh = new Healer("membership", row.id);
    normalizeFlag(mh, row, "isHost");
    normalizeFlag(mh, row, "removed");
    normalizeDate(mh, row, "lastSeenAt");
    normalizeDate(mh, row, "joinedAt");
    const seq = parseNumber(row.lastSeenSeq);
    const cleanLastSeen = seq === undefined || !Number.isFinite(seq) ? 0 : clamp(Math.trunc(seq), 0, room.eventSeq);
    if (row.lastSeenSeq !== cleanLastSeen) { row.lastSeenSeq = cleanLastSeen; mh.add("membership.lastSeenSeq", "sequence-normalized"); }
    repairs.push(...mh.repairs);

    if (row.roomId !== room.id) {
      unrepairable.push({ scope: "membership", playerId: row.id, path: "membership.roomId", code: "dangling-membership" });
      continue;
    }
    if (seenIds.has(row.id)) {
      row.removed = 1;
      unrepairable.push({ scope: "membership", playerId: row.id, path: "membership.id", code: "duplicate-operator" });
      continue;
    }
    seenIds.add(row.id);
    if (typeof row.token === "string" && row.token !== "" && seenTokens.has(row.token)) {
      row.removed = 1;
      unrepairable.push({ scope: "membership", playerId: row.id, path: "membership.token", code: "duplicate-operator" });
      continue;
    }
    if (typeof row.token === "string" && row.token !== "") seenTokens.add(row.token);
    membership.push(row);
  }

  const playerIds = new Set([...membership.map((p) => p.id), ...(opts.knownPlayerIds ?? [])]);
  const activeMembership = membership.filter((p) => p.removed === 0);
  const activeMembershipIds = new Set([
    ...activeMembership.map((p) => p.id),
    ...(opts.activeMembershipIds ?? []),
  ]);
  if (activeMembership.length > 4) {
    // Removing an operator to satisfy the cap would destroy access and
    // progress, so the room stays playable and the excess is logged.
    unrepairable.push({ scope: "membership", path: "membership.active", code: "active-cap-exceeded" });
  }

  const parsedWorld = parseDocument(room.world);
  if (!parsedWorld.ok) {
    unrepairable.push({ scope: "world", path: "world", code: "fatal-unparseable" });
    return { world: null, states: new Map(), healthyPlayers: [], healthyActiveIds: [], activeMembershipCount: activeMembership.length, repairs, unrepairable, fatal: "world-unparseable" };
  }
  const parsedStates = new Map<number, { value: unknown; ok: boolean }>();
  const playerNames = new Map<number, string>();
  for (const row of membership) {
    const parsed = parseDocument(row.state);
    parsedStates.set(row.id, parsed);
    if (parsed.ok && isRec(parsed.value) && isRec(parsed.value.profile) && typeof parsed.value.profile.name === "string") {
      playerNames.set(row.id, parsed.value.profile.name);
    }
  }

  const ctx: HealContext = {
    now: opts.now,
    roomSeasonLength: room.seasonLength,
    playerIds,
    activePlayerIds: activeMembershipIds,
    playerNames,
  };
  const healedWorld = healWorldObject(parsedWorld.value, ctx);
  repairs.push(...healedWorld.repairs.filter((r) => !r.code.startsWith("fatal-")));
  if (!healedWorld.world) {
    unrepairable.push(...healedWorld.repairs.filter((r) => r.code.startsWith("fatal-")));
    return { world: null, states: new Map(), healthyPlayers: [], healthyActiveIds: [], activeMembershipCount: activeMembership.length, repairs, unrepairable, fatal: healedWorld.fatal };
  }
  const world = healedWorld.world;
  const day = dayIndexOf(world.clockMin);
  const season = seasonOf(world, day);
  const marketKeys = new Set(Object.keys(world.market));

  const states = new Map<number, PlayerState>();
  const healthyPlayers: PlayerLike[] = [];
  for (const row of membership) {
    const parsed = parsedStates.get(row.id)!;
    if (typeof row.token !== "string" || row.token.length < 8) {
      unrepairable.push({ scope: "membership", playerId: row.id, path: "membership.token", code: "fatal-token" });
      continue;
    }
    if (!parsed.ok) {
      unrepairable.push({ scope: "player", playerId: row.id, path: "player", code: "fatal-unparseable" });
      continue;
    }
    const healed = healPlayerObject(parsed.value, {
      ...ctx, playerId: row.id, day, season, clockMin: world.clockMin, marketKeys,
    });
    repairs.push(...healed.repairs.filter((r) => !r.code.startsWith("fatal-")));
    if (!healed.state) {
      unrepairable.push(...healed.repairs.filter((r) => r.code.startsWith("fatal-")));
      continue;
    }
    states.set(row.id, healed.state);
    healthyPlayers.push(row);
  }
  const healthyActiveIds = healthyPlayers.filter((p) => p.removed === 0).map((p) => p.id);

  repairs.push(...crossHeal(world, states, healthyActiveIds, activeMembershipIds));

  // Host succession: the host must be a healthy active operator.
  const hostH = new Healer("membership");
  const desiredHost = room.hostPlayerId !== null && healthyActiveIds.includes(room.hostPlayerId)
    ? room.hostPlayerId
    : healthyActiveIds[0] ?? null;
  if (room.hostPlayerId !== desiredHost) {
    room.hostPlayerId = desiredHost;
    hostH.add("membership.hostPlayerId", "host-succession");
  }
  for (const row of membership) {
    const shouldHost = desiredHost !== null && row.id === desiredHost ? 1 : 0;
    if (row.isHost !== shouldHost) { row.isHost = shouldHost; hostH.add("membership.isHost", "host-flag-restored"); }
  }
  repairs.push(...hostH.repairs);

  return {
    world,
    states,
    healthyPlayers,
    healthyActiveIds,
    activeMembershipCount: activeMembership.length,
    repairs,
    unrepairable,
  };
}

export { healPlayerObject, healWorldObject };

// Canonical JSON for semantic equality: a healthy stored document whose
// formatting differs from JSON.stringify output is still left byte-for-byte
// untouched when nothing actually changed.
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const rec = value as Rec;
  const keys = Object.keys(rec).filter((k) => rec[k] !== undefined).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(rec[k])}`).join(",")}}`;
}
export function documentUnchanged(raw: unknown, value: unknown): boolean {
  // Fast path: most saves serialize back to the exact stored bytes (same
  // key order, nothing mutated). One stringify + compare replaces a full
  // parse + canonical sort of both documents on every load/save — this
  // runs several times per poll over a ~15KB world document.
  if (typeof raw === "string" && raw === JSON.stringify(value)) return true;
  const parsed = parseDocument(raw);
  if (!parsed.ok) return false;
  return canonicalJson(parsed.value) === canonicalJson(value);
}

// Message/event JSON columns degrade to an empty record instead of throwing
// the whole room read when a single row is corrupt.
export function safeJsonRecord(raw: unknown): Rec {
  const parsed = parseDocument(raw);
  return parsed.ok && isRec(parsed.value) ? parsed.value : {};
}

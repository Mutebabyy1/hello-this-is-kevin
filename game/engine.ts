// Game engine: state factories, clock, tick/day/season processing, judging,
// capture math. Pure mutations on the loaded room/player documents; the
// actions layer persists them and writes event/message rows.

import {
BLOCS, COWORKERS, CORPS, CRYPTOS, JUDGES, PERSONA_MAP, POLITE, PROFANITY, SCHEDULED_ONLY, SCRIPTS_OF_DAY, THREATS, bankById,
} from "./content";
import { SP_QUICK } from "./personas_sp";
import type {
ActiveCall, CoworkerState, MarketAsset, PersonaPoolState, PlayerState, Profile, WorldState,
} from "./types";

export const DAY_MIN = 720; // 09:00–21:00
export const START_DATE = new Date(2026, 5, 22); // Mon Jun 22 2026

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const ri = (a: number, b: number) => Math.floor(rnd(a, b + 1));
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)] as T;
// Never-repeat draw: pick a line the NPC has not already sent. If the whole
// pool has been used, fall back to any line except the most recent one —
// an identical back-to-back is never acceptable, even at pool exhaustion.
export function pickFresh(used: string[], pool: string[]): string {
  const fresh = pool.filter((l) => !used.includes(l));
  if (fresh.length > 0) return pick(fresh);
  const notLast = pool.filter((l) => l !== used[used.length - 1]);
  return pick(notLast.length > 0 ? notLast : pool);
}
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function dayIndexOf(clockMin: number) { return Math.floor(clockMin / DAY_MIN) + 1; }
export function minuteOfDay(clockMin: number) { return clockMin % DAY_MIN; }
export function dateOf(dayIndex: number) {
  const d = new Date(START_DATE); d.setDate(d.getDate() + (dayIndex - 1)); return d;
}
export function dateKey(dayIndex: number) {
  const d = dateOf(dayIndex);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function dateLabel(dayIndex: number) {
  return dateOf(dayIndex).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}
export function timeLabel(clockMin: number) {
  const total = Math.floor(9 * 60 + minuteOfDay(clockMin));
  const h24 = Math.floor(total / 60), mm = total % 60;
  const ap = h24 >= 12 ? "PM" : "AM"; const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(mm).padStart(2, "0")} ${ap}`;
}
export function stamp(clockMin: number) { return `${dateLabel(dayIndexOf(clockMin))} · ${timeLabel(clockMin)}`; }
export function isWeekend(dayIndex: number) { const d = dateOf(dayIndex).getDay(); return d === 0 || d === 6; }
// SEASON LENGTH LAW (user ruling, Dec 4 2026): a season runs a minimum of
// 14 days and a maximum of 30 — never the old 7. Seasons are anchored in the
// world document (seasonNo / seasonStartDay / seasonLen) rather than derived
// from the room length by pure modular arithmetic, so extending a season
// mid-flight never renumbers seasons already played or re-fires their
// awards. The formulas below project the CURRENT anchor forward/backward,
// which is all any caller ever asks (today, yesterday, the day being rolled
// into) — including the boundary day itself, where the modulo lands on
// day 1 of the incoming season before the anchor flip runs.
export const SEASON_MIN = 14;
export const SEASON_MAX = 30;
export function seasonOf(world: WorldState, dayIndex: number) {
  return world.seasonNo + Math.floor((dayIndex - world.seasonStartDay) / world.seasonLen);
}
export function seasonDayOf(world: WorldState, dayIndex: number) {
  const len = world.seasonLen;
  return (((dayIndex - world.seasonStartDay) % len) + len) % len + 1;
}
// Per-season table goal: $6,000 per operator was calibrated to the old
// 7-day season (~$857/operator/day). The target scales with the season's
// length so the chase keeps the same daily pace at 14–30 days.
export function tableGoalFor(playerCount: number, seasonLen: number) {
  const n = Math.max(1, playerCount);
  const target = Math.round((6000 * n * seasonLen) / 7);
  return { desc: `Table goal: the room banks ${money(target)} combined this season`, target, progress: 0, done: false, reward: "Heat holiday: shared federal pressure -20" };
}

export function quotaFor(tier: number) { return Math.round(400 * Math.pow(1.1, tier - 1)); }
export function payoutMult(tier: number) { return Math.pow(1.15, tier - 1); }
// Sal's mood bends the daily quota (SP): generous −10%, sour +5%.
// The bend keys off the mood Sal ROLLED at day start (world.salMood) — the
// same kind he announces in the group chat and the Floor card prints — so
// the number, the announcement, and the end-of-day judgment can never
// disagree. His live emotion (emotions engine) still drives mood reads and
// floor contagion, but it no longer silently re-bends the quota mid-day
// (a capture scaring Sal used to flip the quota +5% with no text anywhere).
export function quotaWithMood(tier: number, kind: "generous" | "standard" | "sour") {
  const base = quotaFor(tier);
  if (kind === "generous") return Math.round(base * 0.9);
  if (kind === "sour") return Math.round(base * 1.05);
  return base;
}
export function quotaToday(world: WorldState, tier: number) {
  return quotaWithMood(tier, world.salMood.kind);
}

// ---------- the emotional layer (Phase 1) ----------
export type EmotionName = "joy" | "pride" | "affection" | "hope" | "loneliness" | "sadness" | "fear" | "anger" | "embarrassment" | "envy" | "calm";
export interface EmoState { e: string; i: number; mem: { text: string; e: string; day: number; scar?: boolean }[] }
const TEMPERAMENTS: EmotionName[] = ["calm", "hope", "pride", "affection", "calm", "loneliness", "hope", "calm"];
export function emoOf(world: WorldState, id: string): EmoState {
  if (!world.emotions) world.emotions = {};
  let s = world.emotions[id];
  if (!s) {
    let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997;
    s = { e: TEMPERAMENTS[h % TEMPERAMENTS.length]!, i: 25, mem: [] };
    world.emotions[id] = s;
  }
  return s;
}
export function feel(world: WorldState, id: string, e: EmotionName, i: number, day: number, text?: string, scar = false) {
  const s = emoOf(world, id);
  if (s.e === e) s.i = Math.min(100, Math.max(s.i, i));
  else if (i >= s.i - 10) { s.e = e; s.i = Math.max(i, Math.round(s.i * 0.5)); }
  else { s.i = Math.max(0, s.i - 4); return; }
  if (text) { s.mem.push({ text, e, day, scar: scar || undefined }); if (s.mem.length > 5) s.mem = s.mem.slice(-5); }
}
// Daily decay: fondness fades fast, anger/envy cool, grief and humiliation
// linger; a scar memory holds a permanent floor under its emotion.
export function decayEmotions(world: WorldState, day: number) {
  if (!world.emotions) return;
  const RATES: Record<string, number> = { affection: 7, joy: 6, hope: 5, pride: 5, envy: 4, anger: 4, fear: 3, loneliness: 2, sadness: 2, embarrassment: 2, calm: 0 };
  for (const s of Object.values(world.emotions)) {
    const scar = s.mem.filter((m) => m.scar).sort((a, b) => b.day - a.day)[0];
    s.i = Math.max(0, s.i - (RATES[s.e] ?? 3));
    if (scar && s.e === scar.e) s.i = Math.max(s.i, 14); // the scar holds
    if (s.i <= 8 && !scar) { s.e = "calm"; s.i = 20; }
    void day;
  }
}
const EMO_READS: Record<string, string> = {
  joy: "riding high", pride: "quietly proud", affection: "fond of you", hope: "hopeful lately",
  loneliness: "lonely — calls just to talk", sadness: "carrying something heavy", fear: "rattled",
  anger: "still angry", embarrassment: "still ashamed", envy: "envious, and it shows", calm: "steady",
};
export function emoRead(world: WorldState, id: string): string {
  const s = emoOf(world, id);
  const base = EMO_READS[s.e] ?? "steady";
  const last = s.mem[s.mem.length - 1];
  return last && s.i >= 35 ? `${base} — ${last.text}` : base;
}
export function floorClimate(world: WorldState, coworkerIds: string[]): string {
  const counts: Record<string, number> = {};
  for (const id of coworkerIds) { const s = emoOf(world, id); if (s.i >= 35) counts[s.e] = (counts[s.e] ?? 0) + s.i; }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  if (!top) return "The floor's emotional weather: steady. Fluorescent calm.";
  const lines: Record<string, string> = {
    fear: "The floor's emotional weather: fear. Arrests do that. Everybody dials quieter.",
    joy: "The floor's emotional weather: buoyant. Good money makes good moods.",
    anger: "The floor's emotional weather: anger, looking for somewhere to sit.",
    envy: "The floor's emotional weather: envy. Somebody's winning is everybody's weather.",
    sadness: "The floor's emotional weather: heavy. Grief doesn't clock out.",
    loneliness: "The floor's emotional weather: lonely. Half the room would take a call from anybody.",
  };
  return lines[top[0]] ?? "The floor's emotional weather: unsettled.";
}

export function newWorld(seasonLen: number = SEASON_MIN): WorldState {
  const len = clamp(seasonLen, SEASON_MIN, SEASON_MAX);
  const market: Record<string, MarketAsset> = {};
  for (const c of CRYPTOS) market[c.sym] = { sym: c.sym, name: c.name, kind: "crypto", price: c.price, open: c.price, high: c.price, low: c.price, history: [c.price], vol: c.vol, drift: 0 };
  for (const corp of CORPS) market[corp.stockSym] = { sym: corp.stockSym, name: corp.name, kind: "stock", price: rnd(28, 140), open: 0, high: 0, low: 0, history: [], vol: 0.02, drift: 0 };
  for (const s of Object.values(market)) { if (s.open === 0) { s.open = s.price; s.high = s.price; s.low = s.price; s.history = [s.price]; } }
  const corps: WorldState["corps"] = {};
  // Earnings print once per corp per season, on a season day drawn across
  // the whole season (the old ri(2, 6) assumed a 7-day season).
  for (const c of CORPS) corps[c.id] = { id: c.id, security: ri(15, 35), hardenedDays: 0, lastHitDay: 0, stockSym: c.stockSym, earningsDay: ri(2, Math.max(2, len - 1)), flipped: false };
  const pool: Record<string, PersonaPoolState> = {};
  for (const key of Object.keys(PERSONA_MAP)) pool[key] = { busyBy: null, busyUntil: 0, cooldownUntil: 0, grudge: 0, workedCount: 0 };
  const coworkers: Record<string, CoworkerState> = {};
  for (const c of COWORKERS) coworkers[c.id] = { todayEarned: 0, seasonEarned: 0, rate: c.skill * rnd(9, 15), mood: "working" };
  return {
    v: 1, clockMin: 0, lastTickMs: Date.now(), market, corps,
    fedPressure: 8, quietDays: 0, floorRep: 10, informantId: pick(COWORKERS).id,
    informantKnownBy: [], informantFed: false, journalist: 0,
    blacklist: [], plans: [], scriptDay: 0, scriptOptions: [], scriptVotes: {}, scriptWinner: -1, scriptLive: -1,
    tableGoal: null, insurancePool: 0, insuranceMembers: [], safehouseFund: 0, safehouseLevel: 0,
    bailRotation: [], bets: [], pool, coworkers, plaques: [], legacyCards: [],
    syndicate: null, services: [], bounties: [], auction: null, raid: null, huddle: null,
    draft: null, pot: null, seasonPlaquesGiven: 0, seasonNo: 1, seasonStartDay: 1, seasonLen: len, pressConfDay: 0, holidayDay: 0, firstCaptureSeason: 0, pleaNamer: "",
    weather: { id: "clear", label: "Clear and mild", day: 1 },
    salMood: { kind: "standard", day: 1 },
    emotions: {},
    stickyIdx: 0,
    challenge: null,
    contracts: [],
    favors: [],
    rivalName: "The Ninth Street Floor",
    rivalNetWorth: 5000,
    rivalSal: false,
    startedAtMs: Date.now(),
    agentName: "Special Agent Dana Reyes",
    ciLeakDone: false,
    leadVote: null,
  };
}

export function newPlayer(profile: Profile): PlayerState {
  return {
    v: 1, profile, status: "free", jailReleaseDay: 0, captures: 0, hostedBy: null,
    balance: 250, offshore: { caymans: 0, panama: 0, dubai: 0, okafor: 0 }, movedDay: 0, movedToday: 0,
    portfolio: {}, shorts: {}, alerts: [], limitOrders: [], coinSym: null,
    heat: 6, fedCase: 0, stress: 10, cred: bankById(profile.bankId).credStart ?? 50, tier: 1, daysMet: 0, strikes: 0,
    todayEarned: 0, todayCalls: 0, todayReports: 0, lastDayProcessed: 1,
    queue: [], activeCall: null, regulars: {}, crew: [], blocId: null,
    center: { stage: 0, pieces: [], staff: [], name: "", independent: false },
    lifestyle: [], titles: [], lawyerTier: 0, fixerAccess: false, hasInsurance: false,
    confiscated: [], graceDays: 3, whisperLeft: 2, duoInvite: null, loans: [],
    stance: {}, receipts: [], seasonEarned: 0, seasonCaptures: 0, seasonRugPulls: 0, endedSeason: 0, momThreadDay: 0, journalistTalked: 0, appealFund: 0,
    evidence: [], notes: {}, pendingOffshore: [],
    difficulty: "standard", pendingDifficulty: null,
    skills: {}, skillPoints: 0, upgrades: {}, utils: [], voiceModOn: false,
    ringtones: ["default"], ringtone: "default",
    burnersSeason: 0, burnerSeason: 0, burnerStock: 0, tutorialDone: false, chimeCushionSeason: 0, lastRecap: null, legacyPerks: [],
    silasState: "", silasStolen: 0, margaret: "", callbackDue: 0, danDue: 0,
    ricoUnlocked: false, decoySeason: 0, pleaRounds: 0, pleaOffer: 0, subpoenaDay: 0,
    poach: null, openHouse: null, staffVerticals: {}, contractActive: null, yogurt: 0,
    endedKind: "", insiderFlips: [], insiderShorted: [],
    vex: { called: 0, right: 0, lastTipDay: 0, pendingSym: "", pendingDir: 0, pendingDay: 0, pendingPrice: 0 },
    momTopics: [], chatMem: {}, restChoice: "", challengeProgress: 0, challengeDoneDay: 0, leadVotes: 0,
    stats: { earned: 0, callsWon: 0, callsLost: 0, reports: 0, biggestBag: 0, coinsLaunched: 0, rugPulls: 0, transfers: 0, corpCloses: 0, shreds: 0, daysPlayed: 1 },
  };
}

export function netWorth(world: WorldState, p: PlayerState): number {
  let nw = p.balance + p.offshore.caymans + p.offshore.panama + p.offshore.dubai + (p.offshore.okafor ?? 0);
  for (const [sym, pos] of Object.entries(p.portfolio)) { const a = world.market[sym]; if (a) nw += pos.qty * a.price; }
  for (const [sym, s] of Object.entries(p.shorts)) { const a = world.market[sym]; if (a) nw += s.margin + (s.entry - a.price) * s.qty; } // short equity: margin back plus P&L
  nw += p.center.stage * 4000 + p.center.pieces.length * 1200;
  return Math.round(nw);
}

// ---------- free-text judging (rules engine) ----------
export function judgeText(personaKey: string, text: string, call: ActiveCall): { tr: number; su: number; reply: string; hangup?: boolean; report?: boolean } {
  const t = text.toLowerCase();
  const persona = PERSONA_MAP[personaKey];
  if (PROFANITY.some((w) => t.includes(w))) {
    return { tr: -20, su: 45, reply: "…Excuse me? No. Absolutely not. I'm hanging up and reporting this number.", hangup: true, report: true };
  }
  let tr = 2, su = 2;
  if (POLITE.some((w) => t.includes(w))) tr += 6;
  if (THREATS.some((w) => t.includes(w))) { su += 12; tr -= 2; }
  const nameHit = persona && t.includes(persona.name.split(" ")[0]!.toLowerCase());
  if (nameHit) tr += 4;
  // memory: personas remember their pitch — on-topic words land (SP judge)
  if (persona?.keywords?.some((k) => t.includes(k))) tr += 3;
  if (persona && t.includes(persona.vertical.toLowerCase().split(" ")[0]!)) tr += 2;
  if (t.length > 140) { su += 4; tr -= 1; } // rambling
  if (t.includes("gift card")) su += 14;
  if (t.includes("social security") || t.includes("password")) su += 12;
  if (t.includes("verify") || t.includes("confirm") || t.includes("details")) tr += 3;
  if (call.sting && (t.includes("gift card") || t.includes("wire") || t.includes("send"))) su += 10;
  const replies = tr >= 8
    ? ["Okay… you're being very patient with me. Go on.", "Alright, I trust you a little more now. Continue.", "You explain it better than the last one. Go ahead.", "Hmm. You sound like you actually do this for a living. Keep going.", "Nobody's explained it that clearly before. What happens next?", "Okay. Okay, I'm listening properly now. Tell me the rest."]
    : su >= 14
      ? ["That doesn't sound right at all…", "My son told me about calls exactly like this.", "I'm writing your name down, young man.", "Hold on. Hold on. None of that matches what the letter said.", "You keep saying that word and I like it less every time.", "I watch the news, you know. They did a whole segment on people like— on calls like this."]
      : ["Hmm. Go on, I suppose.", "If you say so…", "Alright, but I'm still not sure about this.", "Mm-hm. And then what?", "I'm going to be honest, you lost me a little back there.", "Say that part again, slower. I'm writing it down."];
  // never-repeat within the call: a persona never says the same free-text
  // reply twice on one call (pool exhaustion recycles all but the last line)
  call.freeReplies ??= [];
  const reply = pickFresh(call.freeReplies, replies);
  call.freeReplies.push(reply);
  if (call.freeReplies.length > 40) call.freeReplies.splice(0, call.freeReplies.length - 40);
  return { tr, su, reply };
}

// ---------- queue generation from the shared pool ----------
// SP name rotation for the three list staples — the same script wears
// different names across days, except Margaret Ellis, who is a person.
const NAME_ROTATION: Record<string, string[]> = {
  grandma: ["Rose Delgado", "Edith Parker", "Betty Lawson", "June Hart"],
  dad: ["Dave Kowalski", "Carl Benson", "Greg Nolan", "Steve Marsh"],
  worker: ["Sam Ortiz", "Jordan Lee", "Taylor Brooks", "Casey Reed"],
};

export function genQueue(world: WorldState, p: PlayerState, playerId: number, dayIndex: number) {
  // Bought and inbound leads are not daily queue filler: they survive the
  // rollover until worked or expired, instead of vanishing overnight with
  // the money that bought them. The daily random queue still turns over.
  const carried = p.queue.filter((q) =>
    (q.premium || q.inbound) && (q.expiresDay === undefined || q.expiresDay >= dayIndex)
    && !world.blacklist.some((b) => b.personaKey === q.personaKey));
  if (isWeekend(dayIndex) || p.status === "jailed" || p.status === "lifer" || p.status === "fugitive") {
    p.queue = p.status === "free" ? carried : [];
    return;
  }
  const keys = Object.keys(PERSONA_MAP).filter((k) => {
    if (SCHEDULED_ONLY.has(k)) return false;
    const pool = world.pool[k]; if (!pool) return false;
    if (pool.cooldownUntil > world.clockMin) return false;
    if (world.blacklist.some((b) => b.personaKey === k)) return false;
    return true;
  });
  const stingChance = p.difficulty === "casual" ? 0.07 : p.difficulty === "shark" ? 0.2 : p.graceDays > 0 ? 0.04 : 0.14;
  const chosen: string[] = [];
  const shuffled = [...keys].sort(() => Math.random() - 0.5);
  for (const k of shuffled) {
    if (chosen.length >= 5) break;
    const persona = PERSONA_MAP[k]!;
    if (persona.rare) continue; // whale comes via auction / premium leads only
    if (persona.sting && Math.random() > stingChance) continue;
    chosen.push(k);
  }
  // guarantee a sting sometimes at higher tiers
  if (p.tier >= 2 && Math.random() < 0.4 && !chosen.some((k) => PERSONA_MAP[k]!.sting)) {
    const st = pick(["sting1", "sting2", "sting"]); if (!chosen.includes(st)) chosen[ri(0, chosen.length - 1)] = st;
  }
  p.queue = chosen.map((k, i) => {
    const persona = PERSONA_MAP[k]!;
    const item: PlayerState["queue"][number] = { id: `q${dayIndex}-${playerId}-${i}`, personaKey: k, name: persona.name, hint: persona.hint, kind: persona.vertical };
    const rot = NAME_ROTATION[k];
    if (rot && Math.random() < 0.55) item.nameOverride = pick(rot);
    // callback windows: some marks ask to be called back at a set time
    if (Math.random() < 0.3) {
      item.callbackAt = world.clockMin + ri(45, 200);
      item.hint += ` Asked for a callback around ${timeLabel(item.callbackAt)} — call inside the window and they pick up warm.`;
    }
    return item;
  });
  // SP quick calls: dead air on the list (noanswer / wrong number / voicemail)
  if (Math.random() < 0.5) {
    const qk = pick(["noanswer", "wrong", "voicemail"]);
    const q = SP_QUICK[qk as keyof typeof SP_QUICK];
    if (q) p.queue.push({ id: `qk${dayIndex}-${playerId}`, personaKey: "quick", name: q.name, hint: q.hint, kind: "Dead Air", quick: qk });
  }
  // story scheduling: Margaret's callback, Dan Ellis, the Silas rematch, Voss
  // Story calls land on their due day OR the next working day after it —
  // a due date that fell on a weekend, a jail stint, or a missed queue
  // must not silently delete the arc (exact-day equality did exactly that).
  if (p.callbackDue > 0 && p.callbackDue <= dayIndex && p.margaret === "closed" && !carried.some((q) => q.personaKey === "callback")) {
    p.queue.unshift({ id: `cb${dayIndex}-${playerId}`, personaKey: "callback", name: "Margaret Ellis", hint: "It's Margaret. From the Medicare call. She remembers you.", kind: "Medicare", inbound: true, expiresDay: dayIndex + 2 });
  }
  if (p.danDue > 0 && p.danDue <= dayIndex && !carried.some((q) => q.nameOverride === "Dan Ellis")) {
    p.queue.unshift({ id: `dan${dayIndex}-${playerId}`, personaKey: "dad", name: "Dan Ellis", hint: "Margaret's son. He did the math on your Medicare call. He is NOT calm.", kind: "Warranty", nameOverride: "Dan Ellis", inbound: true, expiresDay: dayIndex + 2 });
  }
  if ((p.silasState === "caught" || p.silasState === "robbed") && dayIndex >= 6 && !p.stance["silas2done"]) {
    if (!carried.some((q) => q.personaKey === "silas2")) p.queue.unshift({ id: `s2${dayIndex}-${playerId}`, personaKey: "silas2", name: "Silas Crowe", hint: "The rematch. He remembers everything — including what he took.", kind: "Crypto", inbound: true, expiresDay: dayIndex + 3 });
  }
  // emotional arcs: a lonely regular calls YOU — loneliness is a dial tone
  for (const key of Object.keys(p.regulars)) {
    const emo = emoOf(world, key);
    if (emo.e === "loneliness" && emo.i >= 40 && !p.queue.some((q) => q.personaKey === key)) {
      const persona = PERSONA_MAP[key];
      if (persona && !carried.some((q) => q.personaKey === key)) p.queue.unshift({ id: `ln${dayIndex}-${playerId}-${key}`, personaKey: key, name: persona.name, hint: `${persona.name} called the office asking for you by voice. Not about business. Loneliness is a dial tone — answer carefully.`, kind: persona.vertical, inbound: true, expiresDay: dayIndex + 1 });
    }
  }
  if (p.fedCase >= 55 && Math.random() < 0.3) {
    if (!carried.some((q) => q.personaKey === "voss")) p.queue.unshift({ id: `voss${dayIndex}-${playerId}`, personaKey: "voss", name: "Unknown Number", hint: "A calm voice that already knows your name. A federal 'courtesy call' — every word is evidence either way.", kind: "Federal", inbound: true, expiresDay: dayIndex + 1 });
  }
  for (const q of carried) if (!p.queue.some((x) => x.id === q.id)) p.queue.push(q);
}

// ---------- coworker / bloc helpers ----------
export function coworkerName(id: string) { return COWORKERS.find((c) => c.id === id)?.name ?? id; }
export function blocName(id: string | null) { return BLOCS.find((b) => b.id === id)?.name ?? "No bloc"; }
export function judgeFor(p: PlayerState) { return JUDGES[p.captures % JUDGES.length]!; }
export function scriptBonus(world: WorldState) {
  // scriptLive is the winning script's own SCRIPTS_OF_DAY index, captured at
  // rollover BEFORE the options are re-rolled — reading scriptOptions[winner]
  // after the re-roll silently applied a random script instead of the voted one.
  if (world.scriptLive === undefined || world.scriptLive < 0) return null;
  return SCRIPTS_OF_DAY[world.scriptLive] ?? null;
}
// Three DISTINCT script options for the daily vote (the old roll could offer
// the same script two or three times).
export function rollScriptOptions(): number[] {
  const pool = SCRIPTS_OF_DAY.map((_, i) => i);
  const out: number[] = [];
  while (out.length < 3 && pool.length > 0) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]!);
  return out;
}

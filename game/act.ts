// Gameplay verbs behind the single `act` action, plus host controls, chat,
// reactions, and the tester bug-report route. Every verb mutates the loaded
// room documents; the wrapper ticks, saves, and invalidates.

import { defineAction, z, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import {
CENTER_PIECES, CORP_MAP, CORPS, COWORKER_LINES, COWORKERS, FLAVOR_LINES, JURISDICTIONS, LIFESTYLE, MOM_LINES, MOM_TOPICS, PERSONA_MAP, RECOVER_LINES, RINGTONES, SAL_LINES, SKILL_DEFS, UPGRADE_DEFS, UTIL_APPS, VENDING, WEATHERS, bankById, type Persona,
} from "./content";
import { SP_QUICK } from "./personas_sp";
import {
clamp, coworkerName, dayIndexOf, emoOf, feel, genQueue, judgeFor, judgeText, minuteOfDay, money, netWorth, payoutMult, pick, pickFresh, ri, rollScriptOptions,
seasonOf, scriptBonus, tableGoalFor,
} from "./engine";
import { loadAuthed, postEvent, postMessage, runTick, saveAll, type DB, type Loaded } from "./roomio";
import type { ActiveCall, ChatMem, PlayerState, WorldState } from "./types";

export interface AC {
  db: DB; L: Loaded; me: PlayerState; meId: number; world: WorldState;
  ev: (kind: string, text: string, data?: Record<string, unknown>, actorId?: number) => Promise<void>;
  msg: (thread: string, senderName: string, body: string, senderId?: number | null) => Promise<void>;
  other: (id: number) => PlayerState | undefined;
  day: number;
}

const JOURNALIST: Persona = {
  key: "journalist", label: "The Journalist", name: "Dana Reyes", age: 36, vertical: "Journalist",
  startTrust: 20, startSusp: 10, winTrust: 999, payout: 0, heatWin: 0, heatReport: 0,
  open: "The Gazette", hint: "She is writing the exposé. Every answer feeds the meter.",
  beats: [
    { v: "Dana Reyes, the Gazette. I'm writing about the call centers off Route 119. Do you work on Sal's floor?", choices: [
      { t: "No comment. And this number's private.", tr: 4, su: 0, r: "Private. Noted. People with nothing to hide usually say that slower." },
      { t: "I just answer phones, lady. Legit work.", tr: 0, su: 10, r: "'Legit work.' Quote of the week. Go on." },
      { t: "Sal's floor? Never heard of it.", tr: -4, su: 14, r: "Never heard of it. From a number my source gave me FROM that floor. Interesting." } ] },
    { v: "My source says the feds are building something called Operation Dead Air. Ring a bell?", choices: [
      { t: "Sounds like a movie. I gotta go, Ms. Reyes.", tr: 4, su: 0, r: "A movie. Sure. I'll put you down as 'declined to comment' — it prints the same." },
      { t: "The feds can build whatever they want. We sell phone plans.", tr: -2, su: 12, r: "'We.' There it is. Thank you, Kevin." },
      { t: "Off the record? The floor's scared. That's all I'll say.", tr: 2, su: 8, r: "Off the record honored. Scared of what, though — that's my next question forever." } ] } ],
};

// Grand Pass loophole fix: raw money inputs must be positive BEFORE any
// clamping — clamp() alone silently floored negatives up to the minimum
// spend, so a -500 laundry run quietly became a $50 run.
function posAmt(v: unknown): number { const n = Number(v ?? 0); if (!isFinite(n) || n <= 0) throw new Error("Enter a positive amount."); return n; }

// Stage-direction guard: persona lines are SPOKEN bubbles. A parenthetical
// character-note ("(a parrot that only swears in Polish)") is a stage
// direction, not speech — the SP extraction appended flavor details to
// generic replies and they rendered as if the persona said them. The source
// lines are cleaned; this guard strips any "(a|an|the) …" aside from a line
// before it reaches a bubble or a voice note, so the class can't regress.
export function spoken(line: string): string {
  return line
    .replace(/\s*\((?:a|an|the)\s[^)]*\)\s*/gi, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.!?,])/g, "$1")
    .trim();
}

// ---------- verbs: SP depth systems (store, life, contracts, basement depth) ----------
const spVerbs: Record<string, (ac: AC, a: Record<string, unknown>) => Promise<string>> = {
  // SP one-tap laundry chain: bank → KVN → offshore, every hop priced and watched
  async laundryChain(ac, a) {
    const me = ac.me;
    const amount = clamp(Math.round(posAmt(a.amount)), 50, 10_000_000);
    if (!isFinite(amount) || amount <= 0) throw new Error("Enter an amount above $0.");
    if (me.balance < amount) throw new Error("Insufficient bank funds.");
    const kvn = ac.world.market["KVN"]; if (!kvn) throw new Error("KVN market is down.");
    const jur = JURISDICTIONS["caymans"]!;
    const afterBuy = amount * 0.995;            // hop 1: desk fee into KVN
    const afterSell = afterBuy * 0.995;          // hop 2: back out of KVN
    const landed = Math.round(afterSell * (1 - jur.fee)); // hop 3: Caymans fee
    me.balance -= amount;
    me.offshore.caymans += landed;
    if (me.movedDay !== ac.day) { me.movedDay = ac.day; me.movedToday = 0; }
    me.movedToday += amount;
    bumpFed(ac, me, amount / 1500 + (me.movedToday > 5000 ? 4 : 0), 0.5); // three hops, three paper trails
    return `Full chain run: ${money(amount)} → KVN → Caymans. ${money(landed)} landed offshore. Fees took ${money(amount - landed)} across three hops, and each hop left a record somewhere.`;
  },

  async sellLifestyle(ac, a) {
    const item = LIFESTYLE.find((l) => l.id === String(a.itemId ?? ""));
    if (!item) throw new Error("Unknown item.");
    if (!ac.me.lifestyle.includes(item.id)) throw new Error("You don't own that.");
    const back = Math.round(item.price * 0.6);
    ac.me.lifestyle = ac.me.lifestyle.filter((x) => x !== item.id);
    ac.me.balance += back;
    return `Sold the ${item.name} for ${money(back)} — 60 cents on the dollar. The forfeiture list mourns a shorter document.`;
  },

  async setNote(ac, a) {
    const key = String(a.personaKey ?? ""); if (!key) throw new Error("Pick a contact.");
    ac.me.notes[key] = String(a.text ?? "").slice(0, 140);
    return "Note pinned to the contact card.";
  },

  // SP lifelines with teeth
  async lifeline(ac, a) {
    const me = ac.me; const kind = String(a.kind ?? "");
    if (kind === "cousin") {
      if ((me.stance["cousinOwed"] ?? 0) > 0) throw new Error("Your cousin is still waiting on the last $300. Family has a ledger too.");
      if (me.balance >= 1500) throw new Error("Your cousin isn't a bank for people who aren't broke. Call when it's real.");
      me.balance += 300; me.stance["cousinOwed"] = 300; me.stance["cousinDue"] = ac.day + 3;
      await ac.msg(`mom:${ac.meId}`, "Mom", "Your cousin told me he sent you $300. Baby, family money comes due FASTER than bank money. Day " + (ac.day + 3) + ". Don't make me hear about it twice.");
      return "Your cousin wired $300. It is due back in 3 days, and the interest is your mother hearing about it.";
    }
    if (kind === "gordy") {
      const sting = Math.random() < 0.25;
      const key = sting ? "sting" : pick(["whale", "taxmark", "romantic", "cryptobro", "exec", "realtor"]);
      me.queue.unshift({ id: `q${Date.now()}g`, personaKey: key, name: PERSONA_MAP[key]?.name ?? "Unknown", kind: "Premium Lead", premium: true, hint: sting ? "Gordy's tip. It smells… laminated." : "Gordy's tip: a premium lead, free. Gordy never explains Gordy." });
      return sting ? "Gordy slid you a 'premium' lead. Something about it smells like a training exercise." : "Gordy's tip is in your queue — a premium lead, no charge. Gordy never explains Gordy.";
    }
    throw new Error("Unknown lifeline.");
  },

  async contractAccept(ac, a) {
    const id = Number(a.id ?? -1);
    const c = ac.world.contracts.find((x) => x.id === id);
    if (!c) throw new Error("That commission is gone — the board turns over daily.");
    if (ac.me.contractActive) throw new Error("Finish your current commission first.");
    ac.world.contracts = ac.world.contracts.filter((x) => x.id !== id);
    ac.me.contractActive = { desc: c.desc, kind: c.kind, n: c.n, progress: 0, reward: c.reward, client: c.client };
    return `Commission accepted: ${c.desc} — ${money(c.reward)} on completion. The Basement pays on proof, not effort.`;
  },

  async vendingBuy(ac, a) {
    const item = VENDING.find((v) => v.id === String(a.itemId ?? ""));
    if (!item) throw new Error("The machine doesn't stock that.");
    if (ac.me.balance < item.price) throw new Error("The machine keeps your dollar's dignity: insufficient funds.");
    ac.me.balance -= item.price;
    ac.me.stress = clamp(ac.me.stress - 2, 0, 100);
    if (item.id === "yogurt") {
      ac.me.yogurt++;
      if (ac.me.yogurt === 3) {
        ac.me.stress = clamp(ac.me.stress - 10, 0, 100);
        await ac.msg("group", "Denise Okafor", "SOMEBODY finally ate the yogurt. The break room is at peace. The prophecy is fulfilled.", null);
        return "You ate the third expired yogurt. It was… fine? The break room treats you differently now. Stress way down.";
      }
      return `Expired yogurt #${ac.me.yogurt} eaten. It expired in March. It is not March. The gag continues.`;
    }
    return `${item.name} acquired. Break-room morale: yours, briefly.`;
  },

  async favorDo(ac, a) {
    const id = Number(a.id ?? -1);
    const f = ac.world.favors.find((x) => x.id === id);
    if (!f) throw new Error("That favor's already been collected or forgotten.");
    ac.world.favors = ac.world.favors.filter((x) => x.id !== id);
    const me = ac.me;
    if (f.reward.includes("heat")) me.heat = clamp(me.heat - 4, 0, 100);
    if (f.reward.includes("cred")) me.cred = clamp(me.cred + 3, 0, 100);
    if (f.reward.includes("stance")) me.stance[`cw:${f.fromId}`] = (me.stance[`cw:${f.fromId}`] ?? 0) + 6;
    return `Favor done for ${coworkerName(f.fromId)}: "${f.text}" — ${f.reward}. The floor keeps receipts of kindness too.`;
  },

  async leadVote(ac, a) {
    const me = ac.me;
    const cid = String(a.coworkerId ?? "");
    if (!COWORKERS.some((c) => c.id === cid)) throw new Error("Vote for a real coworker.");
    const season = seasonOf(ac.world, ac.day);
    if (!ac.world.leadVote || ac.world.leadVote.season !== season) ac.world.leadVote = { season, votes: {}, winner: "" };
    ac.world.leadVote.votes[String(ac.meId)] = cid;
    const tally: Record<string, number> = {};
    for (const v of Object.values(ac.world.leadVote.votes)) tally[v] = (tally[v] ?? 0) + 1;
    const top = Object.entries(tally).sort((x, y) => y[1] - x[1])[0];
    const active = ac.L.players.filter((p) => p.removed === 0).length;
    if (top && top[1] > active / 2 && ac.world.leadVote.winner !== top[0]) {
      ac.world.leadVote.winner = top[0];
      me.cred = clamp(me.cred + 3, 0, 100);
      await ac.ev("news", `🗳 FLOOR LEAD — the operators elect ${coworkerName(top[0])} floor lead for the season. Backers earn a little standing; the lead earns a target on their back.`, {}, ac.meId);
      return `That's a majority — ${coworkerName(top[0])} is floor lead. Your backing earned you cred.`;
    }
    return `Vote cast for ${coworkerName(cid)}. The floor-lead race continues.`;
  },

  async poachCounter(ac) {
    const me = ac.me; if (!me.poach) throw new Error("No poach offer on the table.");
    const cost = Math.round(me.poach.offer * 0.6);
    if (me.balance < cost) throw new Error(`A counter-offer costs ${money(cost)} — you can't afford loyalty today.`);
    me.balance -= cost;
    const member = me.crew.find((c) => c.coworkerId === me.poach!.coworkerId);
    if (member) member.loyalty = clamp(member.loyalty + 10, 0, 100);
    const name = coworkerName(me.poach.coworkerId); me.poach = null;
    await ac.msg(`sys:${ac.meId}`, "Crew Group Chat", `${name}: "…they offered more, you know. but you showed up with most of it and no speech. i'm staying."`);
    return `Counter-offer accepted: ${money(cost)} keeps ${name}, and loyalty like that compounds.`;
  },

  async poachWalk(ac) {
    const me = ac.me; if (!me.poach) throw new Error("No poach offer on the table.");
    const name = coworkerName(me.poach.coworkerId);
    me.crew = me.crew.filter((c) => c.coworkerId !== me.poach!.coworkerId);
    me.center.staff = me.center.staff.filter((s) => s !== me.poach!.coworkerId);
    me.poach = null;
    await ac.ev("news", `🚶 POACHED — ${name} walked from ${me.profile.name}'s crew to the Ninth Street floor. The rival's roster grows; the group chat is quieter.`, {}, ac.meId);
    return `${name} walked. The rival floor sends a thank-you card. It's just a picture of a desk. Their desk.`;
  },

  async openHouse(ac) {
    const me = ac.me;
    if (me.openHouse) throw new Error("You already have a candidate waiting in the lobby. Hire them or send them home.");
    const names = ["Ray Delgado", "Tanya Brooks", "Chris Pruitt", "Mel Sandoval", "Jordan Avery", "Sam Whitaker", "Priya Nair", "Leo Fischer"];
    const traits = ["Ex-insurance adjuster. Calm like a held breath.", "Worked a psychic hotline for six years. Reads people like weather.", "Former collections. Zero conscience, perfect diction.", "Night-shift voice. Could sell sleep to the awake.", "Asks about the break policy three times. Too many times?"];
    me.openHouse = { name: pick(names), trait: pick(traits), plant: Math.random() < 0.15, wage: ri(90, 160) };
    return `${me.openHouse.name} is in the lobby: "${me.openHouse.trait}" Asking ${money(me.openHouse.wage)}/day. Something about one in seven of these is… off. Hire or dismiss from the Floor.`;
  },

  async hireCandidate(ac) {
    const me = ac.me; const cand = me.openHouse; if (!cand) throw new Error("No candidate waiting.");
    me.openHouse = null;
    me.crew.push({ coworkerId: cand.name, loyalty: cand.plant ? 30 : 55, wage: cand.wage });
    if (cand.plant) {
      me.stance["plantHired"] = ac.day;
      await ac.msg(`sys:${ac.meId}`, "Crew Group Chat", `${cand.name}: "thanks for the shot!! quick q — who keeps the books around here? asking for me. i'm the one asking."`);
      return `${cand.name} hired at ${money(cand.wage)}/day. Their questions about the operation are… thorough. Professional. Probably.`;
    }
    return `${cand.name} hired at ${money(cand.wage)}/day. The mini-interview went well. Probably not a fed. Probably.`;
  },

  async dismissCandidate(ac) {
    const me = ac.me; if (!me.openHouse) throw new Error("No candidate waiting.");
    const wasPlant = me.openHouse.plant; const name = me.openHouse.name; me.openHouse = null;
    if (wasPlant) { me.cred = clamp(me.cred + 2, 0, 100); return `You sent ${name} home. A week later a coworker swears they saw them getting into an unmarked sedan with a folder. Your instincts just earned their keep.`; }
    return `${name} took it well. The lobby is empty and slightly colder.`;
  },

  async subpoenaChoice(ac, a) {
    const me = ac.me;
    if (!me.subpoenaDay) throw new Error("No subpoena on file.");
    const mode = String(a.mode ?? "");
    if (mode === "comply") {
      bumpFed(ac, me, 6, 1);
      if (me.evidence.length < 12) me.evidence.push(`Subpoena compliance packet, Day ${ac.day}`);
      me.subpoenaDay = 0;
      return "You complied — handed over just enough paper to look boring. The file got thicker anyway. It always does.";
    }
    if (mode === "lawyer") {
      if (me.lawyerTier < 1) throw new Error("You need a lawyer on retainer to fight a subpoena.");
      if (me.balance < 300) throw new Error("Motion practice costs $300.");
      me.balance -= 300; bumpFed(ac, me, -4, 0); me.subpoenaDay = 0;
      return "Your lawyer buried the subpoena in motions. The grand jury will get to you eventually — later is a whole strategy.";
    }
    throw new Error("Choose: comply or lawyer up.");
  },

  // SP decoy operation: stage a bigger fish, once per season
  async decoyOp(ac) {
    const me = ac.me;
    const season = seasonOf(ac.world, ac.day);
    if (me.decoySeason === season) throw new Error("The decoy well is dry this season — the task force compares notes eventually.");
    if (me.balance < 1500) throw new Error("Staging a bigger fish costs $1,500 in props, burners, and one very convincing fake office.");
    me.balance -= 1500; me.decoySeason = season;
    ac.world.fedPressure = clamp(ac.world.fedPressure - 12, 0, 100);
    bumpFed(ac, me, -10, 0);
    await ac.ev("news", `🎣 BIGGER FISH — federal agents raid a gleaming, empty 'call center' across the river: desks, headsets, a motivational poster, nobody home. Operation Dead Air pivots, delighted, toward the decoy. Whoever staged it bought the whole floor breathing room.`, {}, ac.meId);
    return "The decoy office is raided on live news. The task force is thrilled with itself. Your case cools by real degrees.";
  },

  async challengeEvidence(ac) {
    const me = ac.me;
    if (me.lawyerTier < 2) throw new Error("Evidence challenges need a top-tier lawyer (tier 2).");
    if (me.evidence.length === 0) throw new Error("No evidence on file to challenge.");
    const removed = me.evidence.shift()!;
    bumpFed(ac, me, -5, 0);
    return `Motion granted: "${removed}" is suppressed — fruit of a warrant that said 'phones' and meant 'everything.' The file is thinner.`;
  },

  async setDifficulty(ac, a) {
    const level = String(a.level ?? "");
    if (!["casual", "standard", "shark"].includes(level)) throw new Error("Pick Casual, Standard, or Shark.");
    ac.me.pendingDifficulty = level as "casual" | "standard" | "shark";
    return `Difficulty set to ${level} — it applies at the next day rollover (SP rule: never mid-day, so nobody games a sting roll). Casual: sting density 7%, Shark: 20% and the marks are smarter.`;
  },

  async storeBuySkill(ac, a) {
    const def = SKILL_DEFS.find((s) => s.id === String(a.id ?? ""));
    if (!def) throw new Error("Unknown skill.");
    const cur = ac.me.skills[def.id] ?? 0;
    if (cur >= 5) throw new Error(`${def.name} is maxed at 5.`);
    const cost = cur + 1;
    if (ac.me.skillPoints < cost) throw new Error(`${def.name} level ${cur + 1} costs ${cost} skill point(s) — you have ${ac.me.skillPoints}. Win calls to earn them.`);
    ac.me.skillPoints -= cost; ac.me.skills[def.id] = cur + 1;
    return `${def.name} is now level ${cur + 1}. ${def.desc}`;
  },

  async storeBuyUpgrade(ac, a) {
    const def = UPGRADE_DEFS.find((u) => u.id === String(a.id ?? ""));
    if (!def) throw new Error("Unknown upgrade.");
    const cur = ac.me.upgrades[def.id] ?? 0;
    if (cur >= 5) throw new Error(`${def.name} is maxed at 5.`);
    let price = def.base * (cur + 1);
    if (ac.me.profile.bankId === "navyfed") price = Math.round(price * (1 - (bankById("navyfed").upCut ?? 0)));
    if (ac.me.balance < price) throw new Error(`${def.name} level ${cur + 1} costs ${money(price)}.`);
    ac.me.balance -= price; ac.me.upgrades[def.id] = cur + 1;
    return `${def.name} level ${cur + 1} installed. ${def.desc}`;
  },

  async storeBuyUtil(ac, a) {
    const def = UTIL_APPS.find((u) => u.id === String(a.id ?? ""));
    if (!def) throw new Error("Unknown utility.");
    if (ac.me.utils.includes(def.id)) throw new Error("Already installed.");
    if (ac.me.confiscated.includes(def.id)) throw new Error("That one's in an evidence bag. Basement buyback first.");
    if (ac.me.balance < def.price) throw new Error(`${def.name} costs ${money(def.price)}.`);
    ac.me.balance -= def.price; ac.me.utils.push(def.id);
    if (def.id === "voicechanger") ac.me.voiceModOn = true;
    return `${def.name} installed. ${def.desc}`;
  },

  async voiceModToggle(ac) {
    if (!ac.me.utils.includes("voicechanger")) throw new Error("VoiceMod isn't installed — it's in the Store.");
    ac.me.voiceModOn = !ac.me.voiceModOn;
    return ac.me.voiceModOn ? "VoiceMod ON — positive suspicion gains are cut 20% while it runs." : "VoiceMod OFF. Your real voice, your real risk.";
  },

  async buyRingtone(ac, a) {
    const def = RINGTONES.find((r) => r.id === String(a.id ?? ""));
    if (!def) throw new Error("Unknown ringtone.");
    if (ac.me.ringtones.includes(def.id)) { ac.me.ringtone = def.id; return `"${def.name}" is now your ringtone.`; }
    if (ac.me.balance < def.price) throw new Error(`"${def.name}" costs ${money(def.price)}.`);
    ac.me.balance -= def.price; ac.me.ringtones.push(def.id); ac.me.ringtone = def.id;
    if (def.id === "siren") await ac.msg("group", "Marcus Webb", "whoever set the FEDERAL SIREN ringtone — Sal heard it through the wall and aged a year. worth it.", null);
    return `"${def.name}" installed and set. ${def.note}`;
  },

  // SP burners: escalating price, fading heat-shed, hard cap of 3 per season
  async burnerBuy(ac) {
    const me = ac.me;
    const season = seasonOf(ac.world, ac.day);
    if (me.burnerSeason !== season) { me.burnerSeason = season; me.burnersSeason = 0; }
    if (me.burnersSeason >= 3) throw new Error("Three burners a season is the ceiling — a fourth is a pattern, and patterns are probable cause.");
    const price = 100 * (me.burnersSeason + 1);
    if (me.balance < price) throw new Error(`Burner #${me.burnersSeason + 1} costs ${money(price)} — they get pricier as the pattern forms.`);
    me.balance -= price;
    const shed = [12, 8, 5][me.burnersSeason] ?? 5;
    me.burnersSeason++;
    me.heat = clamp(me.heat - shed, 0, 100);
    bumpFed(ac, me, -3, 0);
    return `Burner #${me.burnersSeason} live: heat −${shed}, federal file −3. The shed fades with each burner — the loop is closed by arithmetic.`;
  },

  // Stocked burners (the tutorial starter bundle): the phone is already
  // paid for, so spending one is free — but it rides the exact same shed
  // ladder and the same 3-per-season cap as a bought burner.
  async burnerUse(ac) {
    const me = ac.me;
    const season = seasonOf(ac.world, ac.day);
    if (me.burnerSeason !== season) { me.burnerSeason = season; me.burnersSeason = 0; }
    if ((me.burnerStock ?? 0) < 1) throw new Error("No stocked burner in hand — buy one above, or finish the tutorial for a free one.");
    if (me.burnersSeason >= 3) throw new Error("Three burners a season is the ceiling — a fourth is a pattern, and patterns are probable cause. The stocked one keeps till next season.");
    me.burnerStock--;
    const shed = [12, 8, 5][me.burnersSeason] ?? 5;
    me.burnersSeason++;
    me.heat = clamp(me.heat - shed, 0, 100);
    bumpFed(ac, me, -3, 0);
    return `Stocked burner live: heat −${shed}, federal file −3. ${me.burnerStock} stocked burner${me.burnerStock === 1 ? "" : "s"} left in hand.`;
  },

  async premiumLead(ac) {
    const me = ac.me;
    if (me.balance < 150) throw new Error("A premium lead costs $150.");
    me.balance -= 150;
    const whaleOk = me.tier >= 4 && Math.random() < 0.3;
    const key = whaleOk ? "whale" : pick(["taxmark", "romantic", "cryptobro", "exec", "realtor", "nurse"]);
    me.queue.unshift({ id: `q${Date.now()}p`, personaKey: key, name: PERSONA_MAP[key]?.name ?? "Unknown", kind: "Premium Lead", premium: true, hint: "Basement-grade lead. The payout ceiling is real; so is the company it keeps." });
    return "Premium lead in your queue — high ceiling, no promises.";
  },

  async restChoice(ac, a) {
    const choice = String(a.choice ?? "");
    if (!["sleep", "oil", "mom"].includes(choice)) throw new Error("Pick a wind-down: sleep, oil change, or call Mom.");
    ac.me.restChoice = choice;
    if (choice === "mom") await ac.msg(`mom:${ac.meId}`, "Mom", "You called just to talk? …Well. Talk then, baby. I'm putting the phone on speaker and the greens on low.");
    return "Wind-down chosen — it lands at tonight's rollover. Even operators have to land the plane.";
  },

  // SP endgame: the $1B moment
  async endingChoice(ac, a) {
    const me = ac.me;
    const nw = netWorth(ac.world, me);
    if (nw < 1_000_000_000) throw new Error(`The ending is a billionaire's door. You're at ${money(nw)}.`);
    const kind = String(a.kind ?? "");
    if (kind === "keep") { me.stance["endingKeep"] = 1; return "You keep going. They never stop watching a billionaire — but then, you never stopped either."; }
    if (kind !== "retire" && kind !== "legit") throw new Error("Choose: retire, legit, or keep.");
    me.endedKind = kind;
    ac.world.legacyCards.push({ playerName: me.profile.name, season: seasonOf(ac.world, ac.day), earned: Math.round(me.stats.earned), biggestBag: me.stats.biggestBag, captures: me.captures, ending: kind === "retire" ? `Retired Clean at ${money(nw)}` : `Went Legit at ${money(nw)}` });
    await ac.ev("news", `👑 A BILLION, BANKED — ${me.profile.name} crossed nine zeros and chose to ${kind === "retire" ? "RETIRE CLEAN" : "GO LEGIT"}. The floor stands a little straighter. The van outside takes one last photograph.`, {}, ac.meId);
    return kind === "retire" ? "Retired clean. The game remembers. So does the plaque wall." : "Legit. Licensed, taxed, and somehow still you. The plaque wall remembers the other thing too.";
  },

  async sellCenter(ac) {
    const me = ac.me;
    if (me.center.stage < 1) throw new Error("No center to sell.");
    const value = me.center.stage * 3500 + me.center.pieces.length * 800;
    me.balance += value;
    me.center = { stage: 0, pieces: [], staff: [], name: "", independent: false };
    me.endedKind = "sold";
    await ac.ev("news", `🏢 CENTER SOLD — ${me.profile.name} sold their operation for ${money(value)} to a buyer who asked no questions and got none answered.`, {}, ac.meId);
    return `Center sold for ${money(value)}. Desks, debts, and ghosts — all theirs now.`;
  },

  async disappear(ac) {
    const me = ac.me;
    const off = me.offshore.caymans + me.offshore.panama + me.offshore.dubai + (me.offshore.okafor ?? 0);
    if (off < 50_000) throw new Error(`Disappearing takes $50,000 offshore. You have ${money(off)} out there.`);
    me.status = "fugitive"; me.hostedBy = -1; me.endedKind = "disappeared";
    await ac.ev("news", `🏝 DISAPPEARED — ${me.profile.name} is gone: apartment empty, center dark, one-way ticket energy. The task force has a photograph and a direction. The island has the rest.`, {}, ac.meId);
    return "You're on the island. The money's offshore, the name's new, the drinks have umbrellas. The file stays open forever — files don't swim.";
  },

  // SP: Vex, the analyst — one tip a day, and a track record you can audit
  async vexTip(ac) {
    const me = ac.me;
    if (me.vex.lastTipDay === ac.day) throw new Error("Vex sends one tip a day. Analysts ration certainty.");
    const syms = Object.keys(ac.world.market).filter((s) => !ac.world.market[s]!.dead);
    const sym = pick(syms); const asset = ac.world.market[sym]!;
    const dirUp = Math.random() < 0.55;
    me.vex = { ...me.vex, lastTipDay: ac.day, pendingSym: sym, pendingDir: dirUp ? 1 : -1, pendingDay: ac.day, pendingPrice: asset.price };
    await ac.msg(`sys:${ac.meId}`, "Vex (Analyst)", `Tip: ${sym} moves ${dirUp ? "up" : "down"} tomorrow. Don't ask how I know. Ask whether I've been right — my record's in your Stats, and I stand by all of it.`);
    return `Vex's tip is in your Notices: ${sym} ${dirUp ? "up" : "down"}. It settles at rollover — right or wrong, it goes on the record.`;
  },

  // SP: flip a corporation's insider into a permanent asset
  async corpFlip(ac, a) {
    const me = ac.me;
    const corp = CORP_MAP[String(a.corpId ?? "")]; if (!corp) throw new Error("Unknown corporation.");
    const cs = ac.world.corps[corp.id]!;
    if (!me.stance[`flipready:${corp.id}`]) throw new Error("No insider is ready to flip — close a stage-3 op first; fear opens the door, money walks through it.");
    if (cs.flipped) throw new Error("That insider already works for you.");
    if (me.balance < 2000) throw new Error("The bribe is $2,000. Insiders price their treason professionally.");
    me.balance -= 2000; cs.flipped = true; me.insiderFlips.push(corp.id);
    delete me.stance[`flipready:${corp.id}`];
    await ac.ev("news", `🕵 INSIDER FLIPPED — a ${corp.name} decision-maker now quietly works for the other side. ${corp.name}'s security grows at half speed from here, and someone inside shreds the memos that matter.`, { corp: corp.id }, ac.meId);
    return `${corp.name}'s insider is yours now: their security hardens at half speed, forever. Best $2,000 in the game.`;
  },
};

export function personaFor(key: string): Persona | null {
  if (key === "journalist") return JOURNALIST;
  if (key === "voss") return VOSS;
  return PERSONA_MAP[key] ?? null;
}

// Special Agent Dana Reyes, on the phone: a federal "courtesy call" (SP
// inbound). Nothing you say is a scam pitch; everything you say is evidence.
const VOSS: Persona = {
  key: "voss", label: "The Courtesy Call", name: "Special Agent Dana Reyes", age: 41, vertical: "Federal",
  startTrust: 20, startSusp: 20, winTrust: 999, payout: 0, heatWin: 0, heatReport: 0,
  open: "Operation Dead Air", hint: "She already knows your name. Calm, documented, boring wins.",
  beats: [
    { v: "This is Special Agent Dana Reyes, FBI. This is a courtesy call, and it's being recorded for both of us. Do you know why I'm calling?", choices: [
      { t: "I sell phone plans, Agent. I genuinely don't.", tr: 4, su: 2, r: "Phone plans. Noted. Your voice has sold a lot of things, according to forty-one complainants." },
      { t: "Am I under arrest? Because I'd like a lawyer present.", tr: 2, su: 6, r: "Not today. Lawyers are for people with something to protect. Do you?", fx: "vossCalm" },
      { t: "You tell me, Dana. You're the one with the board and the string.", tr: -4, su: 14, r: "The board is real. So is the string. Careful, Kevin.", fx: "vossSlip" } ] },
    { v: "We're offering a window — it closes. People who talk early, talk their way into smaller rooms. People who don't… get bigger ones. With company.", choices: [
      { t: "I have nothing to trade, Agent. I answer phones.", tr: 4, su: 0, r: "Everyone has something. You just haven't priced yours yet.", fx: "vossCalm" },
      { t: "Sal runs the floor, I just— I mean. I don't know any Sal.", tr: -6, su: 16, r: "You don't know any Sal. Interesting slip. The tape thanks you.", fx: "vossSlip" },
      { t: "Write this down: I want immunity, in writing, before syllables.", tr: 2, su: 8, r: "Immunity is a door with your name on the other side of it. Think it over." } ] } ],
};

export function bumpFed(ac: AC, p: PlayerState, amt: number, shared = 0) {
  const mult = p.fixerAccess ? 0.8 : 1;
  p.fedCase = clamp(p.fedCase + amt * mult, 0, 130);
  if (shared) ac.world.fedPressure = clamp(ac.world.fedPressure + shared, 0, 100);
}

export async function doCapture(ac: AC, targetId: number, cause: string) {
  const w = ac.world;
  const t = ac.other(targetId); if (!t) return;
  const name = t.profile.name;
  const judge = judgeFor(t);
  t.captures++;
  const seized = Math.round(t.balance * (t.fixerAccess ? 0.6 : 0.85));
  t.balance -= seized;
  const seizedItems = t.lifestyle.map((id) => LIFESTYLE.find((l) => l.id === id)?.name ?? id);
  t.lifestyle = [];
  if (t.utils.length > 0) { seizedItems.push(...t.utils.map((u) => `contraband: ${u}`)); t.utils = []; t.voiceModOn = false; }
  if (!t.confiscated.includes("basement")) t.confiscated.push("basement");
  const locker = t.evidence.length > 0 ? ` Evidence locker itemized: ${t.evidence.slice(0, 4).join("; ")}${t.evidence.length > 4 ? ` (+${t.evidence.length - 4} more exhibits)` : ""}.` : "";
  let insuranceNote = "";
  if (t.hasInsurance && w.insuranceMembers.includes(targetId) && w.insurancePool > 0) {
    const pay = Math.min(w.insurancePool, 1500);
    w.insurancePool -= pay; t.balance += pay;
    insuranceNote = ` The mutual pool paid out ${money(pay)} — the room's premiums at work.`;
  }
  const baseDays = 3 + Math.floor(t.fedCase / 22) + (t.captures - 1) * 2;
  const days = Math.max(2, Math.round(baseDays * judge.mult));
  const lifer = t.captures >= 3;
  t.status = lifer ? "lifer" : "jailed";
  t.jailReleaseDay = ac.day + days;
  t.fedCase = 25;
  t.stress = clamp(t.stress + 30, 0, 100);
  t.activeCall = null; t.queue = [];
  await ac.ev("news", `🚨 CAPTURED — ${name} was taken by Operation Dead Air (${cause}). ${judge.name} presiding: ${lifer ? "LIFE sentence on the third strike" : `${days} days`}. Seized: ${money(seized)} in reachable funds${seizedItems.length ? `, plus ${seizedItems.join(", ")}` : ""}. The Basement line went dark.${locker}${insuranceNote}`, { capture: targetId }, targetId);
  // emotional contagion (Phase 1): an arrest frightens the whole floor for days
  for (const c of COWORKERS) feel(w, c.id, "fear", 65, ac.day, `rattled since ${name}'s arrest`);
  feel(w, "sal", "fear", 55, ac.day, "counting heads after the arrest");
  feel(w, "mom", "sadness", 60, ac.day, "heard about the arrest before anyone called her");
  await ac.msg("group", "Salvatore 'Sal' Romano", `They took ${name}. Nobody say the name on a phone again. We work quieter now.`);
  await ac.msg(`sys:${targetId}`, "Federal Holding", `${judge.name}: "${judge.style}" Sentence: ${lifer ? "LIFE" : `${days} days`}. Seized ${money(seized)}. A plea deal is on the table — name another operator and your time shrinks.`);
  // First Caught plaque + first-capture bets (#28, #53)
  const season = seasonOf(ac.world, ac.day);
  if (w.firstCaptureSeason !== season) {
    w.firstCaptureSeason = season;
    w.plaques.push({ id: Date.now() + ri(1, 999), title: "First Caught", holder: name, detail: `First operator taken in Season ${season}`, season });
  }
  for (const bet of w.bets) {
    if (bet.kind === "firstCapture" && !bet.settled) {
      bet.settled = true;
      const winners = bet.entries.filter((e) => e.pick === name);
      const potAmt = bet.stake * (bet.entries.length + 1);
      if (winners.length > 0) {
        const share = Math.floor(potAmt / winners.length);
        for (const win of winners) { const wp = ac.other(win.playerId); if (wp) wp.balance += share; }
        bet.winnerName = winners.map((x) => x.name).join(", ");
      } else bet.winnerName = "the house";
      await ac.ev("system", `🎲 BET SETTLED — 'first capture' pool paid out${bet.winnerName !== "the house" ? ` to ${bet.winnerName}` : " to nobody — the house keeps it"}.`, {});
    }
  }
  // bail rotation notice (#51)
  const bailer = w.bailRotation.find((id) => id !== targetId && (ac.other(id)?.status === "free"));
  if (bailer) await ac.msg(`sys:${bailer}`, "Bail Roster", `You're first on the rotation: ${name} is inside. Post bail from the Floor screen to cut their wait.`);
  // case bleed (#17): a capture's press raises everyone's persona suspicion via grudge
  for (const key of Object.keys(w.pool)) w.pool[key]!.grudge = clamp(w.pool[key]!.grudge + 2, 0, 30);
  w.fedPressure = clamp(w.fedPressure + 6, 0, 100);
}

async function maybeCaptureCheck(ac: AC) {
  const me = ac.me;
  if (me.status !== "free") return;
  if (me.fedCase >= 85 && me.stance[`warned:${ac.day}`] !== 1) {
    me.stance[`warned:${ac.day}`] = 1;
    await ac.ev("news", `⚠️ RAID WARNING — a utility van with no logo has been parked across from the floor since dawn. Somebody's name is on a warrant draft. Shred what you can, or run.`, {}, ac.meId);
    await ac.msg(`sys:${ac.meId}`, "Burner Phone", "It's you they're circling. Shred-It from the Floor (burns evidence, costs your next call slot), lawyer up, or RUN from Stats before they move.");
    // syndicate raid night trigger (#14)
    if (ac.world.syndicate && ac.world.syndicate.owners.length > 0 && !ac.world.raid) {
      ac.world.raid = { active: true, day: ac.day, shreds: {}, resolved: false };
      await ac.ev("news", `🚐 The van is pointed at the syndicate center. RAID TONIGHT — every owner shreds from the Empire screen. Fastest hands get the salvage bonus.`, {});
    }
  }
  if (me.fedCase >= 110) await doCapture(ac, ac.meId, "the case file hit critical mass");
}

// Daily challenge + Basement contract progress, checked on every close (SP).
async function progressHooks(ac: AC, call: ActiveCall, persona: Persona, pay: number) {
  const me = ac.me; const w = ac.world;
  const ch = w.challenge;
  if (ch && ch.day === ac.day && me.challengeDoneDay !== ac.day) {
    let bump = 0;
    if (ch.kind === "cleanCloses" && me.todayReports === 0) bump = 1;
    if (ch.kind === "earned") bump = pay;
    if (ch.kind === "taxClose" && persona.vertical === "Tax") bump = 1;
    if (ch.kind === "freeWin" && call.usedFreeTextFinal) bump = 1;
    if (ch.kind === "coolCalls" && (call.maxSusp ?? 0) < 50) bump = 1;
    if (bump > 0) {
      me.challengeProgress += bump;
      if (me.challengeProgress >= ch.target) {
        me.challengeDoneDay = ac.day; me.balance += ch.reward;
        await ac.msg(`sys:${ac.meId}`, "Salvatore 'Sal' Romano", `Daily challenge closed: "${ch.desc}" — ${money(ch.reward)} bonus, from me, which means it cost me personally. You're welcome.`);
      }
    }
  }
  const ct = me.contractActive;
  if (ct) {
    let bump = 0;
    if (ct.kind === "taxClean" && persona.vertical === "Tax" && me.todayReports === 0) bump = 1;
    if (ct.kind === "cryptoClose" && persona.vertical === "Crypto") bump = 1;
    if (ct.kind === "quietClose" && (call.maxSusp ?? 100) <= 40) bump = 1;
    if (ct.kind === "anyClose") bump = 1;
    if (bump > 0) {
      ct.progress += bump;
      if (ct.progress >= ct.n) {
        me.balance += ct.reward; me.contractActive = null;
        await ac.msg(`sys:${ac.meId}`, "The Basement", `Contract complete for ${ct.client}: ${money(ct.reward)} posted, no receipt, no names. The Basement remembers who delivers.`);
      }
    }
  }
}

// ---------- call resolution ----------
async function resolveCall(ac: AC, call: ActiveCall, outcome: "win" | "hangup" | "report" | "walk") {
  const me = ac.me; const w = ac.world;
  const persona = personaFor(call.personaKey);
  me.activeCall = null;
  me.todayCalls++;
  ac.world.clockMin += Math.max(8, 18 - 3 * (me.upgrades.battery ?? 0)); // a call costs ~18 minutes, less with a better battery
  const pool = w.pool[call.personaKey];
  if (pool) { pool.busyBy = null; pool.cooldownUntil = w.clockMin + 60 * 6; pool.workedCount++; }
  if (call.personaKey === "journalist") {
    if (outcome === "win") { /* journalist never "wins" */ }
    me.journalistTalked++;
    return "The journalist hangs up, typing. Whatever you said is in a notebook now.";
  }
  if (!persona) return "Call ended.";
  if (outcome === "win") {
    let pay = persona.payout * payoutMult(me.tier);
    const script = scriptBonus(w);
    if (script && script.vertical && script.vertical === persona.vertical) pay *= 1.1;
    if (call.handoffBonus) pay *= 1.1;
    // BIGOT TAX (Phase 2): closing a bigot anyway pays +25%, and it scars them
    let bigotNote = "";
    if (persona.bigot) {
      pay *= 1.25;
      bigotNote = " — includes the BIGOT TAX (+25%): he paid extra for the privilege of being wrong about you.";
      feel(w, call.personaKey, "embarrassment", 75, ac.day, "closed by the very voice he ranted about", true);
      const season = seasonOf(ac.world, ac.day);
      if (!w.plaques.some((pl) => pl.title === "Closed the Bigot" && pl.holder === me.profile.name && pl.season === season)) {
        w.plaques.push({ id: Date.now() + ri(1, 999), title: "Closed the Bigot", holder: me.profile.name, detail: `Closed ${persona.name} for ${money(Math.round(pay))} — bigot tax included`, season });
      }
    }
    if (call.corpId) pay = (CORP_MAP[call.corpId]?.basePay ?? pay) * (1 + (call.corpStage ?? 0) * 0.35);
    // SP payout stack: bank cashback, Tech Talk, Processor, Cash App flat
    const bank = bankById(me.profile.bankId);
    if (bank.pay) pay *= 1 + bank.pay;
    pay *= 1 + 0.04 * (me.skills.tech ?? 0) + 0.03 * (me.upgrades.cpu ?? 0);
    pay = Math.round(pay) + (bank.flat ?? 0);
    let myShare = pay;
    if (call.duoWith) {
      const split = call.duoSplit ?? 30;
      const partner = ac.other(call.duoWith);
      if (partner) { const theirs = Math.round(pay * split / 100); partner.balance += theirs; partner.todayEarned += theirs; myShare = pay - theirs; }
    }
    me.balance += myShare; me.todayEarned += myShare; me.seasonEarned += myShare;
    me.stats.earned += myShare; me.stats.callsWon++;
    me.skillPoints++;
    if (me.utils.includes("recorder")) me.cred = clamp(me.cred + 2, 0, 100);
    me.stats.biggestBag = Math.max(me.stats.biggestBag, myShare);
    if (w.tableGoal) w.tableGoal.progress += myShare;
    me.heat = clamp(me.heat + Math.max(0, persona.heatWin * 0.4 - 2 * (me.skills.nerve ?? 0)), 0, 100);
    bumpFed(ac, me, persona.sting ? 26 : 3.5, persona.sting ? 7 : 1.2);
    me.stress = clamp(me.stress + 4, 0, 100);
    const reg = me.regulars[call.personaKey] ?? { trust: 0, closes: 0, lastDay: 0 };
    reg.closes++; reg.trust = clamp(reg.trust + 10, 0, 100); reg.lastDay = ac.day; reg.lastPay = myShare; me.regulars[call.personaKey] = reg;
    // Mom's third-close beat (SP): the same 'customer' three times gets personal
    if (reg.closes === 3) await ac.msg(`mom:${ac.meId}`, "Mom", "That same 'customer' called the house looking for you, baby. Third time. Whatever your job is, it's getting PERSONAL with people. ❤️ (worried, not mad)");
    // the Margaret chain (SP): closing Margaret Ellis starts the consequence clock
    if (call.personaKey === "grandma" && call.name === "Margaret Ellis" && !me.margaret) {
      me.margaret = "closed"; me.callbackDue = ac.day + ri(2, 3);
    }
    // family webs (SP): relatives of a closed mark hear about it — shared grudge
    if (persona.family) {
      for (const [k, pp] of Object.entries(PERSONA_MAP)) {
        if (k !== call.personaKey && pp.family === persona.family && w.pool[k]) w.pool[k]!.grudge = clamp(w.pool[k]!.grudge + 4, 0, 30);
      }
      if (Math.random() < 0.3) await ac.msg(`sys:${ac.meId}`, "Unknown Number", `A voice note, forwarded twice: "Some man from ${persona.open.split("— ")[1] ?? "a benefits office"} called my family this week. If he calls you — record EVERYTHING." The web is awake.`);
    }
    if (persona.winLine) await ac.msg(`sys:${ac.meId}`, persona.name, `🎙 Voice note (auto-transcribed): "${spoken(persona.winLine)}"`);
    await progressHooks(ac, call, persona, myShare);
    if (call.corpId) {
      const corp = CORP_MAP[call.corpId]!; const cs = w.corps[call.corpId]!;
      me.stats.corpCloses++;
      cs.security = clamp(cs.security + (cs.flipped ? 4 : 9), 0, 100); cs.lastHitDay = ac.day;
      if ((call.corpStage ?? 0) === 2) me.stance[`flipready:${call.corpId}`] = 1;
      me.stance[`corpstage:${call.corpId}`] = (call.corpStage ?? 0) + 1; // insider-shorting detector (SP crime)
      const stock = w.market[corp.stockSym]; if (stock) stock.drift -= 0.03;
      await ac.ev("news", `💥 ${corp.name} BREACH — an insider confirms a ${money(pay)} hole where the ${corp.stages[call.corpStage ?? 0]} used to be. ${corp.name}'s stock dips; their security team is hiring tonight. (Operator: ${me.profile.name})`, { corp: call.corpId }, ac.meId);
      // weekly pot (#25): first corp close of the season takes the pot
      if (w.pot && !w.pot.done && w.pot.season === seasonOf(ac.world, ac.day)) {
        w.pot.done = true; me.balance += w.pot.total;
        await ac.ev("news", `🏆 POT TAKEN — ${me.profile.name} closed the season's first corporate op and swept the ${money(w.pot.total)} pot.`, {}, ac.meId);
      }
    } else {
      await ac.ev("news", `📞 ${persona.label} down — ${persona.name} lost ${money(myShare)} to a smooth voice from ${me.profile.hometown}. The wire thanks ${me.profile.name}.`, {}, ac.meId);
    }
    if (persona.key === "silas") {
      await ac.msg(`sys:${ac.meId}`, "Unknown Number", "Silas: 'You actually did it. Now I know exactly how you sound when you lie. Sleep well, Kevin.'");
      bumpFed(ac, me, 8, 2);
    }
    if (call.sting) {
      await ac.msg(`sys:${ac.meId}`, "Burner Phone", "That 'mark' was Operation Dead Air. Your whole pitch is on tape. The case just grew teeth.");
      if (Math.random() < 0.65) { await doCapture(ac, ac.meId, "a sting pitch, recorded start to finish"); return "It was a sting. They were already standing up."; }
    }
    // emotional residue (Phase 1): a closed mark realizes — slowly, then all at once
    feel(w, call.personaKey, "embarrassment", myShare >= 1000 ? 65 : 45, ac.day, myShare >= 1000 ? "realized what the 'refund' really was" : "a queasy feeling about that phone call", myShare >= 1000);
    if (persona.bigot) {
      await ac.msg("group", pick(["Denise Okafor", "Priya Raman", "Tommy Nguyen"]), `${ac.me.profile.name} just CLOSED ${call.name}. The man who "can just tell" — told his money goodbye. Somewhere there's a HOA meeting getting this story with names changed. 😂`, null);
      if (Math.random() < 0.4) await ac.msg(`mom:${ac.meId}`, "Mom", "Baby, somebody at church told me what that man said to you on the phone. And you took his MONEY anyway? …That's my child. That's exactly my child.");
    }
    await maybeCaptureCheck(ac);
    return `Closed. ${money(myShare)} landed in your bank.${bigotNote}`;
  }
  // losses
  me.stats.callsLost++;
  if (persona.loseLine && outcome !== "walk") await ac.msg(`sys:${ac.meId}`, persona.name, `🎙 Voice note (auto-transcribed): "${spoken(persona.loseLine)}"`);
  if (call.corpId && outcome !== "walk") {
    // public failure (SP): the method gets named in print; the vertical runs hot
    const corp = CORP_MAP[call.corpId]!;
    const cs = w.corps[call.corpId]!;
    cs.hardenedDays = Math.max(cs.hardenedDays, 2);
    bumpFed(ac, me, 5, 2);
    await ac.ev("news", `📰 METHOD NAMED — ${corp.name}'s security blog describes the failed ${corp.stages[call.corpStage ?? 0]} approach in detail: "a confident voice, a plausible form, a deadline." Every operator running ${persona.vertical} works hotter for two days. The blog has comments. The comments are worse.`, { corp: call.corpId }, ac.meId);
  }
  if (outcome === "report") {
    me.todayReports++; me.stats.reports++;
    me.heat = clamp(me.heat + persona.heatReport + 4 + (me.utils.includes("recorder") ? 6 : 0), 0, 100);
    bumpFed(ac, me, 7, 1.5);
    if (me.evidence.length < 12) me.evidence.push(`Complaint transcript — ${persona.name} (${persona.label}), Day ${ac.day}`);
    if (pool) pool.grudge = clamp(pool.grudge + 6, 0, 30);
    feel(w, call.personaKey, "anger", 60, ac.day, "reported the voice that tried them"); // they remember being angry, not just wary
    await ac.ev("system", `☎️ REPORTED — ${persona.name} filed a complaint naming a voice like ${me.profile.name}'s. Det. Voss adds a page to her folder.`, {}, ac.meId);
  } else if (outcome === "hangup") {
    me.heat = clamp(me.heat + persona.heatReport * 0.4, 0, 100);
    if (pool) pool.grudge = clamp(pool.grudge + 3, 0, 30);
    feel(w, call.personaKey, "sadness", 35, ac.day, "a call that left a bruise");
  }
  me.stress = clamp(me.stress + 6, 0, 100);
  await maybeCaptureCheck(ac);
  return outcome === "report" ? "They hung up — and reported the number." : "They hung up.";
}

// SP scripted fx: the Silas arc, Margaret's callback, sting tells, Voss.
// Returns a note when the fx ends the call; null to keep talking.
async function handleFx(ac: AC, call: ActiveCall, fx: string): Promise<string | null> {
  const me = ac.me;
  switch (fx) {
    case "refund": {
      const amt = Math.min(300, me.balance);
      me.balance -= amt; me.margaret = "refunded"; me.cred = clamp(me.cred + 8, 0, 100);
      me.activeCall = null; ac.world.clockMin += 12;
      await ac.msg(`mom:${ac.meId}`, "Mom", "Margaret's boy called the house — said his mama got her money back and won't stop talking about 'the honest one.' Baby. Whatever you're doing out there… that was a good thing you did.");
      return `You gave Margaret her ${money(amt)} back. It is the one clean line in your ledger, and the floor will never understand it.`;
    }
    case "double": {
      me.balance += 300; me.todayEarned += 300; me.margaret = "doubled"; me.danDue = ac.day + 1;
      me.heat = clamp(me.heat + 6, 0, 100);
      me.activeCall = null; ac.world.clockMin += 12;
      return "You took another $300 from Margaret Ellis. Her son Dan keeps his promises, usually. He'll call tomorrow.";
    }
    case "hangup": {
      me.margaret = me.margaret || "hungup";
      me.activeCall = null; ac.world.clockMin += 12;
      return "You hung up on Margaret. She called the office twice more. Nobody told her anything.";
    }
    case "silasCaught": {
      me.silasState = "caught"; me.cred = clamp(me.cred + 6, 0, 100);
      feel(ac.world, "silas", "pride", 70, ac.day, "delighted — somebody finally saw the strings");
      me.activeCall = null; ac.world.clockMin += 10;
      await ac.msg(`sys:${ac.meId}`, "Silas Crowe", "You saw the stage AND the strings. Nobody sees the strings. We'll talk again, Kevin — Day 6, my treat. 🃏");
      return "You called out the reverse-scammer mid-dance. Silas Crowe is… delighted. That's worse, somehow.";
    }
    case "silasSteal": {
      const stolen = Math.min(me.balance, 350 + (call.traps ?? 0) * 125);
      feel(ac.world, "silas", "joy", 65, ac.day, "collected tuition from another operator");
      me.balance -= stolen; me.silasStolen = stolen; me.silasState = "robbed";
      me.activeCall = null; ac.world.clockMin += 10;
      await ac.msg(`sys:${ac.meId}`, "Silas Crowe", `Check your account, friend. Consider it tuition. You know where to find me when you want it back — Day 6. 🃏`);
      return `Silas took ${money(stolen)} out of YOUR account while you were reading him a code. The reverse-scammer collects another one.`;
    }
    case "silasReclaim": {
      const back = me.silasStolen + 600;
      me.balance += back; me.silasState = "reclaimed"; me.stance["silas2done"] = 1;
      me.activeCall = null; ac.world.clockMin += 10;
      return `You took it ALL back — your ${money(me.silasStolen)} plus ${money(600)} of Silas's own stack. Somewhere, a fellow professional is applauding slowly.`;
    }
    case "silasHalf": {
      const back = Math.floor(me.silasStolen / 2);
      me.balance += back; me.silasState = "half"; me.stance["silas2done"] = 1;
      me.activeCall = null; ac.world.clockMin += 10;
      return `You walked away with half — ${money(back)}. Silas keeps the rest and the story. He'll dine out on both.`;
    }
    case "stingSpot": {
      me.cred = clamp(me.cred + 4, 0, 100);
      const persona = personaFor(call.personaKey);
      if (persona && !ac.world.blacklist.some((b) => b.personaKey === call.personaKey)) ac.world.blacklist.push({ personaKey: call.personaKey, label: persona.label, by: me.profile.name });
      me.activeCall = null; ac.world.clockMin += 8;
      return "You clocked the sting mid-pitch — the too-smooth answers, the coached pauses — and killed the call clean. The number is on the shared blacklist now.";
    }
    case "stingPitched": {
      call.sting = true; call.fxDone = true;
      return null; // you pitched a wired room; resolution carries the capture roll
    }
    case "vossCalm": bumpFed(ac, me, -3, 0); return null;
    case "vossSlip": bumpFed(ac, me, 8, 1); if (me.evidence.length < 12) me.evidence.push(`Recorded courtesy call — a slip, on tape, Day ${ac.day}`); return null;
    default: return null;
  }
}

// ---------- verbs: calls ----------
export const callVerbs: Record<string, (ac: AC, a: Record<string, unknown>) => Promise<string>> = {
  async startCall(ac, a) {
    const me = ac.me;
    if (me.status === "jailed" || me.status === "lifer") throw new Error("You're inside. Spectate mode: News, Markets, Messages only.");
    if (me.activeCall) throw new Error("You're already on a call.");
    const qid = String(a.queueId ?? "");
    const item = me.queue.find((q) => q.id === qid);
    if (!item) throw new Error("That lead is gone — the queue moved on.");
    // SP quick calls: dead air resolves instantly — ten minutes, no money
    if (item.quick) {
      me.queue = me.queue.filter((q) => q.id !== qid);
      ac.world.clockMin += 10;
      me.todayCalls++;
      const lines = SP_QUICK[item.quick as keyof typeof SP_QUICK]?.lines ?? ["…nothing."];
      return lines.join(" ");
    }
    const persona = personaFor(item.personaKey); if (!persona) throw new Error("Dead lead.");
    const pool = ac.world.pool[item.personaKey];
    if (pool && pool.busyBy && pool.busyBy !== ac.meId && pool.busyUntil > ac.world.clockMin) {
      throw new Error(`${persona.name} is on the phone with another operator right now. Shared pool — wait for the cooldown.`);
    }
    if (pool) { pool.busyBy = ac.meId; pool.busyUntil = ac.world.clockMin + 45; }
    me.queue = me.queue.filter((q) => q.id !== qid);
    const grudge = pool?.grudge ?? 0;
    // emotional layer: how this persona FEELS today bends the opening meters
    const pemo = emoOf(ac.world, item.personaKey);
    let emoTrust = 0, emoSusp = 0;
    if (pemo.i >= 35) {
      if (pemo.e === "fear") emoSusp += 8;
      else if (pemo.e === "anger") { emoSusp += 6; emoTrust -= 4; }
      else if (pemo.e === "affection" || pemo.e === "joy") emoTrust += 6;
      else if (pemo.e === "sadness" || pemo.e === "loneliness") emoTrust += 3;
      else if (pemo.e === "embarrassment") emoSusp += 4;
      else if (pemo.e === "envy") emoSusp += 3;
    }
    // SP starting-meter weather: the day's weather is a number, not a vibe
    const wth = WEATHERS.find((x) => x.id === ac.world.weather.id) ?? WEATHERS[0]!;
    let startTrust = persona.startTrust + wth.trust + emoTrust;
    let startSusp = persona.startSusp + grudge + wth.susp + emoSusp;
    // time of day (SP): tired marks after 6 PM, generous ones before 10 AM
    const minute = minuteOfDay(ac.world.clockMin);
    if (minute > 540) startSusp += 3;
    if (minute < 60) startTrust += 1;
    // bank + gear: Chase trust, Signal Booster, Persona Kit
    startTrust += bankById(me.profile.bankId).trust ?? 0;
    startSusp = Math.round(startSusp * (1 - 0.04 * (me.upgrades.signal ?? 0)));
    if (me.utils.includes("personakit") && (persona.vertical === "Romance" || persona.vertical === "Medicare")) startTrust += 3;
    if (persona.key === "dad" && me.profile.bankId === "wells") startSusp -= 4; // Wells Fargo: dads start calmer
    // regulars remember you (SP): callback greetings cite the exact history
    const reg = me.regulars[item.personaKey];
    const displayName = item.nameOverride ?? persona.name;
    const log: { who: string; text: string }[] = [];
    if (reg && reg.closes > 0) {
      startTrust += Math.min(10, Math.round(reg.trust / 10));
      log.push({ who: displayName, text: `Oh — it's you. The ${persona.vertical} voice. Last time was Day ${reg.lastDay}${reg.lastPay ? ` — cost me ${money(reg.lastPay)}` : ""}. My family asked about you. Say your piece.` });
    } else {
      log.push({ who: displayName, text: spoken(persona.beats[0]?.v ?? "Hello?") });
    }
    const call: ActiveCall = {
      personaKey: item.personaKey, name: displayName, kind: item.kind, beat: 0,
      trust: clamp(startTrust, 0, 100), susp: clamp(startSusp + (ac.world.journalist > 40 && item.personaKey !== "journalist" ? 4 : 0), 0, 100),
      log, sting: !!persona.sting,
      startedMin: ac.world.clockMin, freeUsed: 0, nameOverride: item.nameOverride, maxSusp: startSusp,
    };
    if (item.personaKey === "journalist") { call.trust = 20; call.susp = 10; }
    // callback window (SP): inside the window they pick up warm; late is noted
    if (item.callbackAt) {
      if (ac.world.clockMin >= item.callbackAt - 30 && ac.world.clockMin <= item.callbackAt + 45) {
        call.trust = clamp(call.trust + 8, 0, 100);
        call.log.push({ who: displayName, text: "You called right when I asked. People don't, usually. …Go on." });
      } else if (ac.world.clockMin > item.callbackAt + 45) {
        call.susp = clamp(call.susp + 4, 0, 100);
      }
    }
    me.activeCall = call;
    // bigot personas (Phase 2): they "read" your voice — unless VoiceMod hides you
    if (persona.bigot) {
      call.bigotMeter = 0;
      if (me.voiceModOn) {
        call.log.push({ who: displayName, text: "…Well now. Aren't you well-spoken. Finally, somebody NORMAL on this line. What are we fixing today, friend?" });
        call.susp = clamp(call.susp - 6, 0, 100);
      } else {
        call.log.push({ who: displayName, text: `Hold on. Hold ON. "${me.profile.name.split(" ")[0]}"? That's the name you're going with? I can always tell, you know. I can just tell.` });
      }
    }
    return `${displayName} picked up.`;
  },

  async callChoice(ac, a) {
    const call = ac.me.activeCall; if (!call) throw new Error("No active call.");
    const persona = personaFor(call.personaKey); if (!persona) throw new Error("Call dropped.");
    const beat = persona.beats[call.beat]; if (!beat) throw new Error("Call dropped.");
    const idx = Number(a.idx ?? -1);
    const choice = beat.choices[idx]; if (!choice) throw new Error("Pick a line.");
    let tr = choice.tr, su = choice.su;
    // SP per-line stack: Speech/Voice Module add trust, Charm bleeds suspicion, VoiceMod cuts gains
    tr += (ac.me.skills.speech ?? 0) + (ac.me.upgrades.voice ?? 0);
    su -= (ac.me.skills.charm ?? 0);
    if (su > 0 && ac.me.voiceModOn) su = Math.round(su * 0.8);
    const script = scriptBonus(ac.world);
    if (script?.id === "velvet" && persona.vertical === "Romance") tr += 3;
    if (script?.id === "ice") su = Math.max(0, su - 2);
    if (call.lookoutBy) { su = Math.max(0, su - 4); call.lookoutBy = undefined; }
    call.trust = clamp(call.trust + tr, 0, 100);
    call.susp = clamp(call.susp + su, 0, 100);
    call.maxSusp = Math.max(call.maxSusp ?? 0, call.susp);
    if (choice.trap) call.traps = (call.traps ?? 0) + 1;
    if (choice.tell) { call.susp = clamp(call.susp - 2, 0, 100); ac.me.stance["stingTellSeen"] = 1; }
    if (choice.feed) bumpFed(ac, ac.me, 4, 0); // loose operational talk, overheard
    call.log.push({ who: "You", text: choice.t });
    if (choice.r) call.log.push({ who: call.name, text: spoken(choice.r) });
    if (choice.fx) { const note = await handleFx(ac, call, choice.fx); if (note !== null) return note; }
    if (!ac.me.activeCall) return "Call ended.";
    // bigot arc (Phase 2, on the emotions engine): tells accumulate unless
    // VoiceMod hides you or you play along with the nonsense (calm lines)
    if (persona.bigot && !ac.me.voiceModOn) {
      call.bigotMeter = Math.max(0, (call.bigotMeter ?? 0) + (choice.calm ? -1 : 1));
      if ((call.bigotMeter ?? 0) === 2) {
        call.log.push({ who: call.name, text: `"Where are you REALLY from? And don't give me the script answer. I know things. I read things. My nephew sends me articles."` });
      }
      if ((call.bigotMeter ?? 0) >= 3) {
        call.bigotRanted = true;
        feel(ac.world, call.personaKey, "anger", 85, ac.day, "ranted at a phone voice and hung up on it");
        ac.me.stats.callsLost++;
        ac.me.activeCall = null;
        ac.world.clockMin += 10;
        await ac.msg("group", pick(["Denise Okafor", "Marcus Webb", "Tommy Nguyen"]), `${call.name} just went FULL HOA-meeting on ${ac.me.profile.name} and hung up. "I can just tell," he says. Tell WHAT, Walter. The man sells warranties. 😂`, null);
        if (Math.random() < 0.15) await ac.ev("news", `📞 LOCAL MAN FURIOUS AT PHONE — a ${ac.world.weather.label.toLowerCase()} afternoon, a warranty call, and one resident who "could just tell." He declined to explain to reporters what he could tell. The Gazette respects the mystery.`, {});
        return `${call.name} hit the limit — the rant, the name-butchering, the dial tone. No report filed: too embarrassed to explain the call to anyone. The floor is crying laughing.`;
      }
    }
    if (call.susp >= 100) return resolveCall(ac, call, "report");
    call.beat++;
    const next = persona.beats[call.beat];
    if (!next) {
      if (call.personaKey === "journalist") {
        ac.world.journalist = clamp(ac.world.journalist + (call.trust > 40 ? 14 : 6), 0, 100);
        if (ac.world.journalist >= 100) { ac.world.journalist = 60; ac.world.fedPressure = clamp(ac.world.fedPressure + 10, 0, 100); await ac.ev("news", `📰 EXPOSÉ PRINTS — the Gazette runs 'THE FLOOR' above the fold. Every persona in town is warier this week, and the task force clips the article for the case board.`, {}); }
        ac.me.activeCall = null; ac.world.clockMin += 12;
        return "She hangs up to write. The exposé meter moved.";
      }
      if (call.personaKey === "voss") {
        ac.me.activeCall = null; ac.world.clockMin += 12;
        return "Agent Reyes thanks you for your time and hangs up first. Somewhere, a tape gets a label with your name on it.";
      }
      return resolveCall(ac, call, call.trust >= persona.winTrust ? "win" : "hangup");
    }
    call.log.push({ who: call.name, text: spoken(next.v) });
    return "Line delivered.";
  },
  async callText(ac, a) {
    const call = ac.me.activeCall; if (!call) throw new Error("No active call.");
    const text = String(a.text ?? "").trim(); if (!text) throw new Error("Type something first.");
    const persona = personaFor(call.personaKey); if (!persona) throw new Error("Call dropped.");
    const judged = judgeText(call.personaKey, text, call);
    call.freeUsed++;
    if (call.beat >= persona.beats.length - 1) call.usedFreeTextFinal = true;
    call.trust = clamp(call.trust + judged.tr, 0, 100);
    call.susp = clamp(call.susp + judged.su, 0, 100);
    call.maxSusp = Math.max(call.maxSusp ?? 0, call.susp);
    call.log.push({ who: "You", text }, { who: call.name, text: spoken(judged.reply) });
    // personas remember wrong lines: grudge grows if you threatened or swore
    if (judged.su >= 20) { const pool = ac.world.pool[call.personaKey]; if (pool) pool.grudge = clamp(pool.grudge + 3, 0, 30); }
    if (judged.report || call.susp >= 100) return resolveCall(ac, call, "report");
    if (judged.hangup) return resolveCall(ac, call, "hangup");
    return "They're listening…";
  },

  async hangUp(ac) {
    const call = ac.me.activeCall; if (!call) throw new Error("No active call.");
    if (call.personaKey === "callback" && !ac.me.margaret) ac.me.margaret = "hungup";
    if (call.personaKey === "dad" && call.nameOverride === "Dan Ellis") ac.me.danDue = 0;
    return resolveCall(ac, call, "walk");
  },

  // SP: the one-shot RECOVER line — offered once when suspicion crosses 75
  async recoverLine(ac, a) {
    const call = ac.me.activeCall; if (!call) throw new Error("No active call.");
    if (call.recoverUsed) throw new Error("You already burned your recover line on this call.");
    if (call.susp < 75) throw new Error("The recover line is for when suspicion crosses 75 — it's a parachute, not a pillow.");
    const line = RECOVER_LINES[Number(a.idx ?? 0)]; if (!line) throw new Error("Pick a recover line.");
    call.recoverUsed = true;
    call.susp = clamp(call.susp + line.su, 0, 100);
    call.trust = clamp(call.trust + line.tr, 0, 100);
    call.log.push({ who: "You", text: line.t }, { who: call.name, text: "…Okay. Okay. Start again, then. I'm listening — once." });
    return "The line lands. Suspicion bleeds off. You get exactly one of those per call.";
  },

  // SP call flavor buttons: small talk with real meter consequences
  async flavorLine(ac, a) {
    const call = ac.me.activeCall; if (!call) throw new Error("No active call.");
    const line = FLAVOR_LINES.find((f) => f.id === String(a.id ?? "")); if (!line) throw new Error("Unknown flavor line.");
    if (call.stanceFlavor === line.id) throw new Error("You already worked that angle on this call.");
    call.stanceFlavor = line.id;
    let tr = line.tr, su = line.su;
    const wth = WEATHERS.find((x) => x.id === ac.world.weather.id);
    if (line.id === "weather" && wth && wth.id !== "clear") { tr += 2; call.log.push({ who: call.name, text: `${wth.talk} (${wth.label.toLowerCase()} — everybody's talking about it.)` }); }
    call.trust = clamp(call.trust + tr, 0, 100);
    call.susp = clamp(call.susp + su, 0, 100);
    call.log.push({ who: "You", text: `[${line.t}]` }, { who: call.name, text: spoken(line.r) });
    return "Flavor delivered.";
  },

  async handoff(ac, a) {
    const call = ac.me.activeCall; if (!call) throw new Error("No active call.");
    const toId = Number(a.toId);
    const partner = ac.other(toId); if (!partner) throw new Error("Partner not found.");
    if (partner.status !== "free" || partner.activeCall) throw new Error("Your partner can't take the call right now.");
    // botched chance: cold partner + suspicious persona
    const botched = Math.random() < (call.susp > 55 ? 0.5 : 0.15);
    partner.activeCall = { ...call, log: [...call.log, { who: "You", text: "Let me get my supervisor — one moment." }, { who: call.name, text: botched ? "A supervisor? Now I'm nervous…" : "A supervisor? Alright, that sounds official." }], handoffBonus: !botched };
    partner.activeCall.susp = clamp(partner.activeCall.susp + (botched ? 18 : -4), 0, 100);
    ac.me.activeCall = null;
    partner.stance[`p:${ac.meId}`] = clamp((partner.stance[`p:${ac.meId}`] ?? 0) + 3, -50, 100);
    await ac.msg(`dm:${Math.min(ac.meId, toId)}:${Math.max(ac.meId, toId)}`, ac.me.profile.name, `Handed you ${call.name} mid-call — ${botched ? "it landed rough, sorry" : "warmed up, close it"}.`, ac.meId);
    return botched ? "Botched handoff — suspicion spiked for your partner." : "Smooth handoff. Trust bonus rides with the call.";
  },

  async duoInvite(ac, a) {
    const toId = Number(a.toId); const target = ac.other(toId);
    if (!target) throw new Error("Partner not found.");
    target.duoInvite = { fromId: ac.meId, fromName: ac.me.profile.name, split: clamp(Number(a.split ?? 30), 5, 60) };
    await ac.msg(`dm:${Math.min(ac.meId, toId)}:${Math.max(ac.meId, toId)}`, ac.me.profile.name, `Duo call invite: ride my next call as supervisor for ${target.duoInvite.split}% of the close. Accept from your Phone screen.`, ac.meId);
    return "Invite sent.";
  },

  async duoRespond(ac, a) {
    const me = ac.me; const inv = me.duoInvite; if (!inv) throw new Error("No pending duo invite.");
    me.duoInvite = null;
    if (!a.accept) return "Declined.";
    const host = ac.other(inv.fromId);
    if (!host?.activeCall) throw new Error("Their call already ended.");
    host.activeCall.duoWith = ac.meId; host.activeCall.duoSplit = inv.split;
    host.activeCall.trust = clamp(host.activeCall.trust + 6, 0, 100);
    host.activeCall.log.push({ who: "Supervisor", text: `${me.profile.name} joins as the supervisor. The persona sits up straighter.` });
    return "You're on the call as supervisor. Payout splits on the close.";
  },

  async whisper(ac, a) {
    const me = ac.me;
    if (me.whisperLeft <= 0) throw new Error("No whisper rides left today.");
    const target = ac.other(Number(a.toId));
    if (!target?.activeCall) throw new Error("They're not on a call.");
    if (me.stats.callsWon <= target.stats.callsWon && me.tier <= target.tier) throw new Error("Whisper mentors must out-rank the caller — more closes or a higher tier.");
    me.whisperLeft--;
    target.activeCall.trust = clamp(target.activeCall.trust + 4, 0, 100);
    target.activeCall.susp = clamp(target.activeCall.susp - 3, 0, 100);
    target.activeCall.log.push({ who: "Whisper", text: `${me.profile.name} (in your ear): "Slow down. Let them talk. Then ask for the details like it's routine."` });
    return "Whisper delivered — their meters moved.";
  },

  async lookout(ac, a) {
    const target = ac.other(Number(a.toId));
    if (!target?.activeCall) throw new Error("They're not on a call.");
    if (ac.me.activeCall) throw new Error("You can't run lookout mid-call.");
    target.activeCall.lookoutBy = ac.me.profile.name;
    ac.me.queue = ac.me.queue.slice(1); // costs your next call slot
    await ac.msg(`dm:${Math.min(ac.meId, Number(a.toId))}:${Math.max(ac.meId, Number(a.toId))}`, ac.me.profile.name, "On lookout for your call. Next line lands softer.", ac.meId);
    return "Lookout posted — their next line gets a suspicion cut. It cost your next queue slot.";
  },

  async corpStart(ac, a) {
    const me = ac.me;
    if (me.status !== "free") throw new Error("You can't run corporate ops right now.");
    if (me.activeCall) throw new Error("Finish your current call first.");
    const corp = CORP_MAP[String(a.corpId ?? "")]; if (!corp) throw new Error("Unknown corporation.");
    const stage = clamp(Number(a.stage ?? 0), 0, 2);
    const cs = ac.world.corps[corp.id]!;
    const sec = cs.security + (cs.hardenedDays > 0 ? 12 : 0);
    // SP: the stage trees ARE the Gatekeeper / Insider / Decision-Maker scripts
    const persona = PERSONA_MAP[stage === 2 ? "corp_boss" : stage === 1 ? "corp_insider" : "corp_gate"]!;
    me.activeCall = {
      personaKey: persona.key, name: `${corp.name} — ${corp.stages[stage]}`, kind: "Corporate", beat: 0,
      trust: Math.max(5, persona.startTrust - Math.floor(sec / 6)), susp: clamp(persona.startSusp + Math.floor(sec / 4) + 2 * (stage + 1), 0, 95),
      log: [
        { who: "System", text: `🎵 Hold music — ${stage === 0 ? "four" : stage === 1 ? "seven" : "eleven"} minutes of it. Corporate hold queues are a suspicion tax everybody pays.` },
        { who: `${corp.name} — ${corp.stages[stage]}`, text: spoken(persona.beats[0]?.v ?? "Hello?") },
      ], sting: false, corpId: corp.id, corpStage: stage, startedMin: ac.world.clockMin, freeUsed: 0, maxSusp: 0,
    };
    return `${corp.name}, stage ${stage + 1} (${corp.stages[stage]}). Shared security is at ${Math.round(sec)} — every operator who's hit them made this harder.`;
  },

  async introduce(ac, a) {
    const me = ac.me;
    const key = String(a.personaKey ?? "");
    const reg = me.regulars[key];
    if (!reg || reg.trust < 40) throw new Error("That regular doesn't trust you enough to take an introduction yet.");
    const targetId = Number(a.toId);
    const target = ac.other(targetId); if (!target) throw new Error("Partner not found.");
    const persona = PERSONA_MAP[key]; if (!persona) throw new Error("Unknown persona.");
    target.queue.unshift({ id: `intro${ac.day}-${ac.meId}-${targetId}`, personaKey: key, name: persona.name, hint: `Introduced by ${me.profile.name}. They come pre-warmed.`, kind: persona.vertical });
    target.regulars[key] = { trust: 30, closes: 0, lastDay: ac.day };
    return `${persona.name} will take ${target.profile.name}'s call — your name opened the door.`;
  },
};

// ---------- verbs: feds & survival ----------
export const fedVerbs: Record<string, (ac: AC, a: Record<string, unknown>) => Promise<string>> = {
  async accuse(ac, a) {
    const w = ac.world;
    const cid = String(a.coworkerId ?? "");
    if (!COWORKERS.some((c) => c.id === cid)) throw new Error("Unknown coworker.");
    if (cid === w.informantId) {
      if (!w.informantKnownBy.includes(ac.meId)) w.informantKnownBy.push(ac.meId);
      await ac.ev("system", `🕵️ THE INFORMANT — ${ac.me.profile.name} quietly confirmed the floor's CI: ${coworkerName(cid)}. The accusation stays off the books… for now.`, {}, ac.meId);
      return `Correct. ${coworkerName(cid)} is the CI. You can now feed them false info from the Floor.`;
    }
    ac.me.heat = clamp(ac.me.heat + 10, 0, 100);
    ac.me.stance[cid] = clamp((ac.me.stance[cid] ?? 0) - 20, -50, 100);
    await ac.ev("system", `❌ WRONG ACCUSATION — ${ac.me.profile.name} named ${coworkerName(cid)} as the informant. The floor goes cold; the real CI smiles somewhere.`, {}, ac.meId);
    return "Wrong. The floor heard about it, and so did the real informant.";
  },

  async feedInformant(ac) {
    const w = ac.world;
    if (!w.informantKnownBy.includes(ac.meId)) throw new Error("You don't know who the CI is yet.");
    w.informantFed = true;
    w.fedPressure = clamp(w.fedPressure - 5, 0, 100);
    bumpFed(ac, ac.me, -6, 0);
    await ac.ev("system", `🎭 DISINFORMATION — ${ac.me.profile.name} fed the CI a beautiful lie. It'll be in a federal report by Friday, wrong in all the right places.`, {}, ac.meId);
    return "The lie is planted. Federal pressure eases.";
  },

  async lawyerUp(ac, a) {
    const tier = clamp(Number(a.tier ?? 1), 1, 3);
    const cost = [0, 400, 1500, 5000][tier]!;
    if (ac.me.balance < cost) throw new Error(`Tier ${tier} counsel costs ${money(cost)}.`);
    ac.me.balance -= cost; ac.me.lawyerTier = tier;
    ac.me.fedCase = clamp(ac.me.fedCase - tier * 6, 0, 130);
    return `Counsel retained (tier ${tier}). Some paperwork just got… slower for the government.`;
  },

  async hireFixer(ac) {
    if (ac.me.balance < 900) throw new Error("The fixer charges $900, cash, no receipt.");
    ac.me.balance -= 900; ac.me.fixerAccess = true;
    return "You have a fixer now. Case growth slows, seizures shrink. He does not exist.";
  },

  async useFixer(ac) {
    if (!ac.me.fixerAccess) throw new Error("No fixer on retainer.");
    ac.me.fixerAccess = false;
    ac.me.fedCase = clamp(ac.me.fedCase - 18, 0, 130);
    ac.me.heat = clamp(ac.me.heat - 15, 0, 100);
    return "A file somewhere lost three pages. Your case breathes easier.";
  },

  async shred(ac) {
    const w = ac.world;
    if (w.raid?.active && w.syndicate?.owners.includes(ac.meId)) {
      w.raid.shreds[String(ac.meId)] = (w.raid.shreds[String(ac.meId)] ?? 0) + 1;
      ac.me.stats.shreds++;
      return `Shredded a box. Total: ${w.raid.shreds[String(ac.meId)]}. Fastest hands take the salvage bonus.`;
    }
    if (ac.me.stance[`shred:${ac.day}`] === 1) throw new Error("Already shredded today.");
    ac.me.stance[`shred:${ac.day}`] = 1;
    ac.me.fedCase = clamp(ac.me.fedCase - 8, 0, 130);
    ac.me.queue = ac.me.queue.slice(1);
    return "Shred-It done: scripts, sticky notes, the spare SIM. Case -8. It cost your next call slot.";
  },

  async lineCheck(ac) {
    ac.me.stance[`swept:${ac.day}`] = 1;
    return "Line swept: no taps found today. (Sweep days are every 3rd day — skipping one is a coin flip with the feds.)";
  },

  async flee(ac) {
    const me = ac.me;
    if (me.status !== "free") throw new Error("You're not free to run.");
    if (me.fedCase < 60 && me.stance[`warned:${ac.day}`] !== 1) throw new Error("No raid warning yet — running now just makes you a fugitive for fun.");
    me.status = "fugitive"; me.activeCall = null;
    const cost = me.profile.bankId === "capone" ? 240 : 300;
    me.balance = Math.max(0, me.balance - cost);
    await ac.ev("news", `🏃 FUGITIVE — ${me.profile.name} didn't come back from lunch. Bank frozen, desk cleaned out, one burner phone between them and Operation Dead Air.`, {}, ac.meId);
    return "You're running. Bank's frozen, offshore still answers. Couch-surf with a partner or buy into the safehouse network.";
  },

  async couchSurf(ac, a) {
    const me = ac.me;
    if (me.status !== "fugitive") throw new Error("Only fugitives couch-surf.");
    const hostId = Number(a.hostId ?? -1);
    if (hostId === -1) {
      if (ac.world.safehouseLevel < 1) throw new Error("The room hasn't funded a safehouse yet.");
      me.hostedBy = -1;
      return "The safehouse takes you in. Rotating couches, blackout curtains, no questions.";
    }
    const host = ac.other(hostId); if (!host) throw new Error("Host not found.");
    me.hostedBy = hostId;
    host.fedCase = clamp(host.fedCase + 3, 0, 130);
    host.stance[`p:${ac.meId}`] = clamp((host.stance[`p:${ac.meId}`] ?? 0) + 6, -50, 100);
    me.receipts.push({ text: `${host.profile.name} hid you on their couch (Day ${ac.day})`, day: ac.day });
    await ac.msg(`dm:${Math.min(ac.meId, hostId)}:${Math.max(ac.meId, hostId)}`, me.profile.name, "I'm on your couch till this cools. Your federal attention just ticked up for it — I owe you.", ac.meId);
    return `You're on ${host.profile.name}'s couch. Their attention rises; yours falls slower.`;
  },

  async evict(ac) {
    for (const tp of ac.L.players) {
      const s = ac.other(tp.id); if (s && s.hostedBy === ac.meId) { s.hostedBy = null; return `${s.profile.name} is off your couch.`; }
    }
    throw new Error("Nobody's surfing your couch.");
  },

  // SP: plea negotiation rounds — the prosecutor's offer improves as you hold out, and holding out has a price
  async pleaNegotiate(ac) {
    const me = ac.me;
    if (me.status !== "jailed" && me.status !== "lifer") throw new Error("Plea deals are for the inside.");
    me.pleaRounds++;
    const offer = Math.max(10, 40 - me.pleaRounds * 7 + ri(-3, 3));
    me.pleaOffer = offer;
    const lines = [
      `The AUSA slides a folder across the table. "Cooperate and we talk ${offer}% off. This offer expires when I stand up." She does not stand up.`,
      `Round ${me.pleaRounds + 1}: "You're not the biggest fish, ${me.profile.name.split(" ")[0]}. But you're the one in the chair." Current offer: ${offer}% off for a name.`,
      `"My supervisor says I'm being generous." ${offer}% off. The folder is thinner than last time. So is her patience.`,
    ];
    await ac.msg(`sys:${ac.meId}`, "Federal Holding", lines[Math.min(2, me.pleaRounds - 1)] ?? lines[0]!);
    return `Negotiation round ${me.pleaRounds}: the offer stands at ${offer}% off your remaining time for naming another operator. Use Plea: Name with the offer live.`;
  },

  async pleaName(ac, a) {
    const me = ac.me;
    if (me.status !== "jailed" && me.status !== "lifer") throw new Error("Plea deals are for the inside.");
    const target = ac.other(Number(a.targetId));
    if (!target) throw new Error("Name a real operator.");
    const cut = me.pleaOffer > 0 ? me.pleaOffer / 100 : 0.5; // negotiated offer, or the standing 50%
    target.fedCase = clamp(target.fedCase + 25, 0, 130);
    target.receipts.push({ text: `${me.profile.name} named you in a plea deal (Day ${ac.day})`, day: ac.day });
    // a snitch reveal poisons the room's trust in everyone (Phase 1 contagion)
    for (const c of COWORKERS) feel(ac.world, c.id, "anger", 45, ac.day, `a plea deal named names — trust is rationed now`);
    me.jailReleaseDay = Math.max(ac.day + 1, me.jailReleaseDay - Math.ceil((me.jailReleaseDay - ac.day) * cut));
    if (me.status === "lifer") { me.status = "jailed"; me.jailReleaseDay = ac.day + 10; }
    me.pleaRounds = 0; me.pleaOffer = 0;
    ac.world.pleaNamer = me.profile.name;
    ac.world.plaques.push({ id: Date.now() + ri(1, 999), title: "The Snitch", holder: me.profile.name, detail: `Named ${target.profile.name} for a shorter sentence`, season: seasonOf(ac.world, ac.day) });
    await ac.ev("news", `🐀 PLEA DEAL — ${me.profile.name} is cooperating. ${target.profile.name}'s name is now in the federal file, in the informant's own handwriting-adjacent font.`, {}, ac.meId);
    return `You named ${target.profile.name}. Your time shrinks. The floor will know — the wire just told them.`;
  },

  async bailOut(ac, a) {
    const target = ac.other(Number(a.targetId));
    if (!target || (target.status !== "jailed")) throw new Error("They're not inside.");
    const cost = 800;
    if (ac.me.balance < cost) throw new Error(`Bail is ${money(cost)}.`);
    ac.me.balance -= cost;
    target.status = "free"; target.fedCase = clamp(target.fedCase - 10, 0, 130);
    target.stance[`p:${ac.meId}`] = clamp((target.stance[`p:${ac.meId}`] ?? 0) + 15, -50, 100);
    target.receipts.push({ text: `${ac.me.profile.name} posted your ${money(cost)} bail (Day ${ac.day})`, day: ac.day });
    ac.me.receipts.push({ text: `You posted bail for ${target.profile.name} (Day ${ac.day})`, day: ac.day });
    await ac.ev("news", `🚪 BAILED — ${ac.me.profile.name} posted ${money(cost)} and walked ${target.profile.name} out of holding. The rotation works.`, {}, ac.meId);
    return `${target.profile.name} is out. Debts like that get remembered — it's on their receipts.`;
  },

  async appealFund(ac, a) {
    const amount = clamp(Math.round(posAmt(a.amount)), 1, 1_000_000);
    const target = ac.other(Number(a.targetId));
    if (!target || target.status !== "lifer") throw new Error("Appeals are for lifers.");
    if (ac.me.balance < amount) throw new Error("Insufficient funds.");
    ac.me.balance -= amount; target.appealFund += amount;
    if (target.appealFund >= 25000) {
      target.status = "free"; target.appealFund = 0; target.fedCase = 40;
      await ac.ev("news", `⚖️ APPEAL WON — the room's legal fund cracked ${target.profile.name}'s life sentence. They walk out owing four people everything.`, {}, Number(a.targetId));
      return "The appeal landed. They're free — and they know who paid.";
    }
    return `Appeal fund for ${target.profile.name}: ${money(target.appealFund)} of $25,000.`;
  },

  async alibi(ac, a) {
    const target = ac.other(Number(a.targetId));
    if (!target) throw new Error("Partner not found.");
    target.fedCase = clamp(target.fedCase - 8, 0, 130);
    if (Math.random() < 0.3) {
      ac.me.fedCase = clamp(ac.me.fedCase + 10, 0, 130);
      target.fedCase = clamp(target.fedCase + 6, 0, 130);
      await ac.ev("system", `🔗 ALIBI CRACKED — ${ac.me.profile.name} vouched for ${target.profile.name}; the timeline didn't hold. Both cases are now LINKED in the file.`, {}, ac.meId);
      return "The lie cracked. Your cases are linked now — you rise and fall together.";
    }
    const tid = Number(a.targetId);
    ac.me.stance[`p:${tid}`] = clamp((ac.me.stance[`p:${tid}`] ?? 0) + 4, -50, 100);
    return `You vouched for ${target.profile.name}. It held. Their case cools; the debt is social.`;
  },

  async huddle(ac, a) {
    ac.world.huddle = { untilMin: ac.world.clockMin + 60, reason: String(a.reason ?? "Emergency").slice(0, 120) };
    await ac.msg("group", ac.me.profile.name, `🚨 HUDDLE — ${ac.world.huddle.reason}. Everybody in here, now.`, ac.meId);
    await ac.ev("system", `🚨 EMERGENCY HUDDLE called by ${ac.me.profile.name}: ${ac.world.huddle.reason}`, {}, ac.meId);
    return "Huddle called. The group chat is the war room for the next hour.";
  },
};

// ---------- verbs: money & markets ----------
export const moneyVerbs: Record<string, (ac: AC, a: Record<string, unknown>) => Promise<string>> = {
  async transfer(ac, a) {
    const me = ac.me;
    if (me.status === "fugitive") throw new Error("Your bank is frozen while you're running.");
    if (me.status === "jailed" || me.status === "lifer") throw new Error("No transfers from inside.");
    const toId = Number(a.toId); const target = ac.other(toId);
    if (!target) throw new Error("Recipient not found.");
    const rawAmount = Number(a.amount ?? 0);
    if (!isFinite(rawAmount) || rawAmount <= 0) throw new Error("Enter an amount above $0.");
    const amount = clamp(Math.round(rawAmount), 1, 10_000_000);
    const via = String(a.via ?? "bank");
    let fee = 0;
    if (via === "laundry") { fee = Math.round(amount * 0.05); bumpFed(ac, me, amount / 900, 0.8); }
    else if (via === "bank") fee = me.profile.bankId === "cashapp" ? 0 : Math.round(amount * 0.01); // SP: Cash App transfers are free; bank wires cost 1%
    if (me.balance < amount + fee) throw new Error("Insufficient bank funds (amount + fee).");
    me.balance -= amount + fee; target.balance += amount;
    me.stats.transfers++;
    target.receipts.push({ text: `${me.profile.name} sent you ${money(amount)} via ${via === "laundry" ? "the laundry" : "bank"} (Day ${ac.day})`, day: ac.day });
    await ac.msg(`dm:${Math.min(ac.meId, toId)}:${Math.max(ac.meId, toId)}`, "Bank", `${me.profile.name} → you: ${money(amount)}${fee ? ` (fee ${money(fee)})` : ""}.`, null);
    return `Sent ${money(amount)} to ${target.profile.name}${fee ? `, fee ${money(fee)}` : ""}.`;
  },

  async loanOffer(ac, a) {
    const toId = Number(a.toId); const target = ac.other(toId);
    if (!target) throw new Error("Borrower not found.");
    const amount = clamp(Math.round(posAmt(a.amount)), 10, 1_000_000);
    const dueDays = clamp(Math.round(Number(a.dueDays ?? 3)), 1, 14);
    const id = Date.now() + ri(1, 9999);
    const owed = Math.round(amount * 1.1);
    ac.me.loans.push({ id, otherId: toId, otherName: target.profile.name, amount: owed, dueDay: ac.day + dueDays, dir: "owed" });
    target.loans.push({ id, otherId: ac.meId, otherName: ac.me.profile.name, amount: owed, dueDay: ac.day + dueDays, dir: "pending" });
    await ac.msg(`dm:${Math.min(ac.meId, toId)}:${Math.max(ac.meId, toId)}`, ac.me.profile.name, `Loan offer: ${money(amount)} now, ${money(owed)} back by Day ${ac.day + dueDays}. Accept or decline it in your Bank. Written terms, no vibes.`, ac.meId);
    return "Loan offered with written terms.";
  },

  async loanRespond(ac, a) {
    const me = ac.me;
    const id = Number(a.loanId);
    const mine = me.loans.find((l) => l.id === id && (l.dir as string) === "pending");
    if (!mine) throw new Error("No such pending loan.");
    const lender = ac.other(mine.otherId); if (!lender) throw new Error("Lender gone.");
    const theirs = lender.loans.find((l) => l.id === id);
    if (!a.accept) {
      me.loans = me.loans.filter((l) => l.id !== id);
      if (theirs) lender.loans = lender.loans.filter((l) => l.id !== id);
      return "Loan declined.";
    }
    const principal = Math.round(mine.amount / 1.1);
    if (lender.balance < principal) throw new Error("The lender can't cover it anymore.");
    lender.balance -= principal; me.balance += principal;
    mine.dir = "owe";
    me.receipts.push({ text: `You took ${money(principal)} from ${mine.otherName}, owe ${money(mine.amount)} by Day ${mine.dueDay}`, day: ac.day });
    lender.receipts.push({ text: `${me.profile.name} accepted your loan — ${money(mine.amount)} due Day ${mine.dueDay}`, day: ac.day });
    return `Loan accepted: ${money(principal)} in your bank, ${money(mine.amount)} owed by Day ${mine.dueDay}.`;
  },

  async loanRepay(ac, a) {
    const me = ac.me;
    const id = Number(a.loanId);
    const mine = me.loans.find((l) => l.id === id && l.dir === "owe");
    if (!mine) throw new Error("No such debt.");
    if (me.balance < mine.amount) throw new Error(`You owe ${money(mine.amount)} — short right now.`);
    const lender = ac.other(mine.otherId);
    me.balance -= mine.amount;
    if (lender) { lender.balance += mine.amount; lender.loans = lender.loans.filter((l) => l.id !== id); lender.stance[`p:${ac.meId}`] = clamp((lender.stance[`p:${ac.meId}`] ?? 0) + 5, -50, 100); }
    me.loans = me.loans.filter((l) => l.id !== id);
    me.cred = clamp(me.cred + 4, 0, 100);
    return "Debt settled. Cred up, receipts clean.";
  },

  async offshoreMove(ac, a) {
    const me = ac.me;
    const jur = JURISDICTIONS[String(a.jurisdiction ?? "")]; if (!jur) throw new Error("Pick a jurisdiction.");
    const jkey = String(a.jurisdiction) as keyof PlayerState["offshore"];
    const amount = clamp(Math.round(posAmt(a.amount)), 10, 10_000_000);
    const dir = String(a.dir ?? "out");
    if (dir === "out") {
      if (me.status === "jailed" || me.status === "lifer") throw new Error("No offshore moves from inside.");
      me.offshore[jkey] = me.offshore[jkey] ?? 0;
      const feeRate = (me.stance["svc:laundry"] ?? 0) > 0 ? 0 : jur.fee;
      const fee = Math.round(amount * feeRate);
      if (feeRate === 0) me.stance["svc:laundry"] = (me.stance["svc:laundry"] ?? 1) - 1;
      if (me.balance < amount) throw new Error("Insufficient bank funds.");
      me.balance -= amount;
      if (me.movedDay !== ac.day) { me.movedDay = ac.day; me.movedToday = 0; }
      me.movedToday += amount;
      // the DAY's aggregate movement is what's watched; slicing doesn't hide it
      let scrutiny = amount * jur.scrutiny / 100 + (me.movedToday > 5000 ? 4 : 0);
      if (jkey === "dubai" && amount > 5000) scrutiny += 3; // Dubai watches big single wires
      bumpFed(ac, me, scrutiny, 0.4);
      if (me.movedToday > 5000 && me.stance[`struct:${ac.day}`] !== 1) {
        me.stance[`struct:${ac.day}`] = 1;
        await ac.ev("system", `🏦 STRUCTURING FLAG — ${me.profile.name} moved ${money(me.movedToday)} offshore today in pieces. The aggregate is what's watched, and it's watched.`, {}, ac.meId);
      }
      // SP: Okafor Private Banking is a honeypot — the money lands, and so does the file
      if (jkey === "okafor") {
        me.offshore[jkey] += amount - fee;
        bumpFed(ac, me, 12, 1);
        if (me.evidence.length < 12) me.evidence.push(`Okafor account-opening packet, signed, Day ${ac.day}`);
        await ac.msg(`sys:${ac.meId}`, "Okafor Private Banking", "Welcome, valued client! Your funds are settled INSTANTLY. A relationship manager will be in touch. (They will. That's the problem.)");
        return `${money(amount - fee)} settled at Okafor — instantly. Too instantly. Somewhere, a task-force analyst just smiled at a wire alert with your name on it.`;
      }
      // SP timing: Panama lands next morning — money in the pipe is not money in hand
      if (jkey === "panama") {
        me.pendingOffshore.push({ jur: "panama", amount: amount - fee, landDay: ac.day + 1 });
        return `${money(amount - fee)} is in the Panama pipe (fee ${money(fee)}) — it lands tomorrow morning. Money in transit can't be seized, but it can't be spent either.`;
      }
      me.offshore[jkey] += amount - fee;
      return `${money(amount - fee)} landed in ${jur.name} (fee ${money(fee)}). Offshore money survives seizures.`;
    }
    const back = Math.min(amount, me.offshore[jkey]);
    if (back <= 0) throw new Error("Nothing there to bring back.");
    me.offshore[jkey] -= back; me.balance += back;
    bumpFed(ac, me, back * jur.scrutiny / 150, 0);
    return `${money(back)} brought back onshore from ${jur.name}.`;
  },

  async marketBuy(ac, a) {
    const me = ac.me;
    const sym = String(a.sym ?? ""); const asset = ac.world.market[sym]; if (!asset || asset.dead) throw new Error("Unknown asset.");
    const spend = clamp(posAmt(a.amount), 10, 100_000_000);
    if (me.status === "fugitive") throw new Error("Bank frozen — can't fund buys on the run.");
    if (me.balance < spend) throw new Error("Insufficient bank funds.");
    const feeRate = 0.005; // SP: flat desk fee — no bank halves it anymore
    const qty = (spend * (1 - feeRate)) / asset.price;
    me.balance -= spend;
    const cur = me.portfolio[sym] ?? { qty: 0, avg: 0 };
    cur.avg = (cur.avg * cur.qty + asset.price * qty) / (cur.qty + qty); cur.qty += qty;
    me.portfolio[sym] = cur;
    asset.drift += 0.002 * Math.min(5, spend / 2000); // your own flow nudges the shared price
    return `Bought ${qty.toFixed(qty < 1 ? 4 : 2)} ${sym} @ ${money(asset.price)} — the whole room trades this same price.`;
  },

  async marketSell(ac, a) {
    const me = ac.me;
    if (me.status === "fugitive") throw new Error("Bank frozen — no market trading on the run, sells included. Offshore still answers.");
    const sym = String(a.sym ?? ""); const asset = ac.world.market[sym]; if (!asset) throw new Error("Unknown asset.");
    const pos = me.portfolio[sym]; if (!pos || pos.qty <= 0) throw new Error("No position.");
    const qty = a.all ? pos.qty : Math.min(pos.qty, Number(a.qty ?? 0));
    if (qty <= 0) throw new Error("Enter a quantity.");
    pos.qty -= qty;
    const proceeds = qty * asset.price * 0.995;
    me.balance += proceeds;
    if (asset.kind === "coin") { asset.drift -= 0.004; if (asset.pool) asset.pool = Math.max(0, asset.pool - qty * asset.price * 0.4); }
    return `Sold ${qty.toFixed(qty < 1 ? 4 : 2)} ${sym} for ${money(proceeds)}.`;
  },

  async shortOpen(ac, a) {
    const me = ac.me;
    if (me.status === "fugitive") throw new Error("Bank frozen — no market trading on the run. Offshore still answers.");
    const sym = String(a.sym ?? ""); const asset = ac.world.market[sym]; if (!asset) throw new Error("Unknown asset.");
    const qty = clamp(posAmt(a.qty), 0.01, 1_000_000);
    const margin = qty * asset.price * 0.5;
    if (me.balance < margin) throw new Error(`Shorting ${qty} ${sym} needs ${money(margin)} margin.`);
    // SP: shorting a corp you personally worked is insider trading — a crime, not a freebie
    const corp = CORPS.find((c) => c.stockSym === sym);
    if (corp && me.stance[`corpstage:${corp.id}`] && me.stance[`insidershort:${corp.id}`] !== 1) {
      me.stance[`insidershort:${corp.id}`] = 1;
      bumpFed(ac, me, 5, 1);
      if (me.evidence.length < 12) me.evidence.push(`SECURITIES — short position opened against ${corp.name} after working its phones, Day ${ac.day}`);
      await ac.msg(`sys:${ac.meId}`, "Margin Desk", `Heads up: you shorted ${corp.name} after running its own operation. The SEC has a name for that, a form for that, and now a line on your case board for that.`);
    }
    me.balance -= margin;
    me.shorts[sym] = { qty, entry: asset.price, margin };
    return `Short open: ${qty} ${sym} @ ${money(asset.price)}, ${money(margin)} margin posted. A spike can margin-call you.`;
  },

  async shortClose(ac, a) {
    const me = ac.me;
    if (me.status === "fugitive") throw new Error("Bank frozen — no market trading on the run. The desk's margin calls still land; yours wait.");
    const sym = String(a.sym ?? ""); const asset = ac.world.market[sym]; if (!asset) throw new Error("Unknown asset.");
    const s = me.shorts[sym]; if (!s) throw new Error("No short open.");
    const pnl = (s.entry - asset.price) * s.qty;
    me.balance += s.margin + pnl;
    delete me.shorts[sym];
    return `Short closed: P&L ${pnl >= 0 ? "+" : ""}${money(pnl)}. Margin returned.`;
  },

  async launchCoin(ac, a) {
    const me = ac.me;
    if (me.coinSym) throw new Error("You already have a coin live.");
    const name = String(a.name ?? "").trim().slice(0, 24); if (!name) throw new Error("Name your coin.");
    const sym = String(a.sym ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
    if (!sym || ac.world.market[sym]) throw new Error("Ticker taken or invalid.");
    const seed = clamp(Math.round(posAmt(a.seed)), 100, 10_000_000);
    if (me.balance < seed) throw new Error("Insufficient funds to seed the pool.");
    me.balance -= seed;
    ac.world.market[sym] = { sym, name, kind: "coin", price: 1, open: 1, high: 1, low: 1, history: [1], vol: 0.05, drift: 0, hype: 42, pool: seed, ownerId: ac.meId };
    me.coinSym = sym; me.stats.coinsLaunched++;
    me.portfolio[sym] = { qty: seed * 0.4, avg: 1 };
    await ac.ev("news", `🪙 NEW COIN — ${me.profile.name} launched ${name} (${sym}) with ${money(seed)} of seed liquidity. The room can buy it, pump it, or bury it.`, {}, ac.meId);
    return `${name} (${sym}) is live. Price runs on hype; exits pay from the real pool — paper value is not money.`;
  },

  async coinShill(ac) {
    const me = ac.me; if (!me.coinSym) throw new Error("No coin to shill.");
    const asset = ac.world.market[me.coinSym]; if (!asset) throw new Error("Coin gone.");
    // SP money sanitizer: hype from shilling caps at +30 per day — the room
    // tunes out a coin that's screamed about hourly, by arithmetic.
    if (asset.hypeDay !== ac.day) { asset.hypeDay = ac.day; asset.hypeGain = 0; }
    const add = Math.min(11, 30 - (asset.hypeGain ?? 0));
    if (add <= 0) throw new Error("The room's heard enough about your coin today — shill hype caps at +30/day. It resets at rollover.");
    asset.hypeGain = (asset.hypeGain ?? 0) + add;
    asset.hype = clamp((asset.hype ?? 40) + add, 0, 100);
    await ac.msg("group", me.profile.name, `🚀 ${asset.name} (${asset.sym}) is criminally undervalued rn. Do what you want with that information.`, ac.meId);
    return `Shilled in the group chat. Hype +${add} — the price breathes it in on the next ticks.`;
  },

  async coinSell(ac, a) { return moneyVerbs.marketSell!(ac, { ...a, sym: ac.me.coinSym }); },

  async rugPull(ac) {
    const me = ac.me; if (!me.coinSym) throw new Error("No coin to rug.");
    const asset = ac.world.market[me.coinSym]; if (!asset) throw new Error("Coin gone.");
    const out = Math.round((asset.pool ?? 0) * 0.92);
    me.balance += out;
    asset.pool = 0; asset.price = Math.max(0.01, asset.price * 0.02); asset.hype = 0; asset.dead = true;
    me.stats.rugPulls++;
    bumpFed(ac, me, 16, 5);
    // coworkers/players holding it burn stance
    for (const tp of ac.L.players) { const s = ac.other(tp.id); if (s && tp.id !== ac.meId && (s.portfolio[me.coinSym]?.qty ?? 0) > 0) { s.stance[`p:${ac.meId}`] = clamp((s.stance[`p:${ac.meId}`] ?? 0) - 25, -50, 100); s.receipts.push({ text: `${me.profile.name} rugged ${asset.name} — your bag went to near zero (Day ${ac.day})`, day: ac.day }); } }
    await ac.ev("news", `🧨 RUG PULLED — ${asset.name} (${me.coinSym}) cratered 98% in minutes. ${me.profile.name} walked with ${money(out)}. The SEC thread on the Case Board now has a name on it: theirs.`, {}, ac.meId);
    me.coinSym = null;
    return `Rugged. ${money(out)} out of the pool. Holders are furious and the SEC has a thread with your name on it.`;
  },

  async setAlert(ac, a) {
    const sym = String(a.sym ?? ""); if (!ac.world.market[sym]) throw new Error("Unknown asset.");
    ac.me.alerts.push({ id: Date.now() + ri(1, 999), sym, dir: a.dir === "below" ? "below" : "above", price: Math.max(0.01, Number(a.price ?? 0)) });
    return "Alert set — the Margin Desk will message you when it trips.";
  },

  async addLimit(ac, a) {
    const sym = String(a.sym ?? ""); if (!ac.world.market[sym]) throw new Error("Unknown asset.");
    ac.me.limitOrders.push({ id: Date.now() + ri(1, 999), sym, side: a.side === "sell" ? "sell" : "buy", qty: Math.max(0.01, Number(a.qty ?? 0)), price: Math.max(0.01, Number(a.price ?? 0)) });
    return "Limit order resting. It fills on a market tick through your price — even while you're offline.";
  },

  async cancelOrder(ac, a) {
    const id = Number(a.id);
    ac.me.limitOrders = ac.me.limitOrders.filter((o) => o.id !== id);
    ac.me.alerts = ac.me.alerts.filter((o) => o.id !== id);
    return "Cancelled.";
  },
};

// ---------- verbs: floor, politics, room systems ----------
export const roomVerbs: Record<string, (ac: AC, a: Record<string, unknown>) => Promise<string>> = {
  async scriptVote(ac, a) {
    ac.world.scriptVotes[String(ac.meId)] = clamp(Number(a.idx ?? 0), 0, 2);
    return "Vote in. The winning script is tomorrow's floor-wide bonus.";
  },

  async joinBloc(ac, a) {
    ac.me.blocId = String(a.blocId ?? "") || null;
    return ac.me.blocId ? "Bloc joined. Their friends bury your complaints; their enemies are yours." : "Bloc left.";
  },

  async heatBuddy(ac, a) {
    const target = ac.other(Number(a.toId)); if (!target) throw new Error("Partner not found.");
    ac.me.stance["heatbuddy"] = Number(a.toId);
    target.stance["heatbuddy"] = ac.meId;
    return `Heat buddies with ${target.profile.name}: clean days bleed heat off both of you.`;
  },

  async sabotage(ac, a) {
    const me = ac.me;
    const target = ac.other(Number(a.toId)); if (!target) throw new Error("Target not found.");
    const kind = String(a.kind ?? "rumor");
    if (me.balance < 150) throw new Error("Sabotage costs $150 in favors and prints.");
    me.balance -= 150;
    if (kind === "poach") {
      const keys = Object.keys(target.regulars);
      if (keys.length === 0) throw new Error("They have no regulars worth poaching.");
      const key = keys[0]!;
      delete target.regulars[key];
      me.regulars[key] = { trust: 25, closes: 0, lastDay: ac.day };
      await ac.ev("system", `🥷 POACHED — a regular quietly changed voices this week. ${target.profile.name} is down a whale-watcher; ${me.profile.name} is up one.`, {}, ac.meId);
    } else {
      target.heat = clamp(target.heat + 8, 0, 100);
      target.stance[`p:${ac.meId}`] = clamp((target.stance[`p:${ac.meId}`] ?? 0) - 12, -50, 100);
      await ac.ev("system", `🗞️ RUMOR — somebody's been telling the Gazette and Det. Voss that ${target.profile.name} is the loud one. Their heat climbs.`, {}, ac.meId);
    }
    me.stance[`sab:${Number(a.toId)}:${ac.day}`] = 1;
    // bounty auto-claim check (#12)
    for (const b of ac.world.bounties) {
      if (b.targetId === Number(a.toId) && !b.claimedBy && b.posterId !== ac.meId) {
        b.claimedBy = me.profile.name; me.balance += b.amount;
        await ac.ev("system", `🎯 BOUNTY PAID — ${me.profile.name} collected ${money(b.amount)} on ${target.profile.name}. Proof was… sufficient.`, {}, ac.meId);
      }
    }
    return "Done. Quietly.";
  },

  async bountyPost(ac, a) {
    const amount = clamp(Math.round(posAmt(a.amount)), 50, 1_000_000);
    if (ac.me.balance < amount) throw new Error("Bounties are escrowed up front.");
    const target = ac.other(Number(a.toId)); if (!target) throw new Error("Target not found.");
    ac.me.balance -= amount;
    ac.world.bounties.push({ id: Date.now() + ri(1, 999), posterId: ac.meId, posterName: ac.me.profile.name, targetId: Number(a.toId), targetName: target.profile.name, amount, kind: a.kind === "expose" ? "expose" : "sabotage" });
    return `Bounty posted: ${money(amount)} on ${target.profile.name}. First operator to land sabotage/exposure collects.`;
  },

  async blacklistAdd(ac, a) {
    const key = String(a.personaKey ?? "");
    const persona = PERSONA_MAP[key]; if (!persona) throw new Error("Unknown persona.");
    if (ac.world.blacklist.some((b) => b.personaKey === key)) throw new Error("Already on the shared blacklist.");
    ac.world.blacklist.push({ personaKey: key, label: persona.label, by: ac.me.profile.name });
    await ac.ev("system", `🚫 BLACKLISTED — ${ac.me.profile.name} logged ${persona.name} (${persona.label}) as a sting risk. That number is dead for the whole room now.`, {}, ac.meId);
    return "Logged. Everyone's queue drops that number.";
  },

  async planAdd(ac, a) {
    const text = String(a.text ?? "").trim().slice(0, 200); if (!text) throw new Error("Write the plan first.");
    ac.world.plans.push({ id: Date.now() + ri(1, 999), author: ac.me.profile.name, text, day: ac.day });
    return "Pinned to the Plans Board.";
  },

  async planDelete(ac, a) {
    ac.world.plans = ac.world.plans.filter((p) => p.id !== Number(a.id));
    return "Plan removed.";
  },

  async gift(ac, a) {
    const target = ac.other(Number(a.toId)); if (!target) throw new Error("Recipient not found.");
    if (ac.me.balance < 25) throw new Error("A gift costs $25.");
    ac.me.balance -= 25; target.balance += 25;
    target.stance[`p:${ac.meId}`] = clamp((target.stance[`p:${ac.meId}`] ?? 0) + 5, -50, 100);
    return `Gift sent to ${target.profile.name}. Small money, long memory.`;
  },

  async insuranceJoin(ac) {
    if (ac.me.hasInsurance) throw new Error("Already in the pool.");
    if (ac.me.balance < 60) throw new Error("First premium is $60.");
    ac.me.balance -= 60; ac.world.insurancePool += 60;
    ac.me.hasInsurance = true;
    if (!ac.world.insuranceMembers.includes(ac.meId)) ac.world.insuranceMembers.push(ac.meId);
    return "You're in the mutual pool: $60/day premiums, up to $1,500 back on a capture. The pool pays from what's actually in it.";
  },

  async safehouseFund(ac, a) {
    const amount = clamp(Math.round(posAmt(a.amount)), 10, 1_000_000);
    if (ac.me.balance < amount) throw new Error("Insufficient funds.");
    ac.me.balance -= amount; ac.world.safehouseFund += amount;
    ac.world.safehouseLevel = Math.min(3, Math.floor(ac.world.safehouseFund / 2500));
    return `Safehouse fund: ${money(ac.world.safehouseFund)} (level ${ac.world.safehouseLevel}). Any member's fugitive can hide there.`;
  },

  async potJoin(ac) {
    const season = seasonOf(ac.world, ac.day);
    if (!ac.world.pot || ac.world.pot.season !== season) ac.world.pot = { season, contributions: {}, total: 0, done: false };
    if (ac.world.pot.done) throw new Error("This season's pot is already taken.");
    if (ac.world.pot.contributions[String(ac.meId)]) throw new Error("You're already in the pot.");
    if (ac.me.balance < 200) throw new Error("Pot buy-in is $200.");
    ac.me.balance -= 200; ac.world.pot.total += 200; ac.world.pot.contributions[String(ac.meId)] = 200;
    return `In the pot: ${money(ac.world.pot.total)}. First corporate close of the season sweeps it.`;
  },

  async betCreate(ac, a) {
    const stake = clamp(Math.round(posAmt(a.stake)), 10, 100_000);
    if (ac.me.balance < stake) throw new Error("Your stake is escrowed up front.");
    ac.me.balance -= stake;
    const bet = { id: Date.now() + ri(1, 999), creatorId: ac.meId, creatorName: ac.me.profile.name, desc: String(a.desc ?? "Side bet").slice(0, 120), kind: (a.kind === "firstCapture" ? "firstCapture" : "manual") as "firstCapture" | "manual", stake, entries: [], settled: false };
    ac.world.bets.push(bet);
    return "Bet posted with your stake in escrow. Others join from the Floor; first-capture bets settle themselves.";
  },

  async betJoin(ac, a) {
    const bet = ac.world.bets.find((b) => b.id === Number(a.betId));
    if (!bet || bet.settled) throw new Error("Bet closed.");
    if (bet.entries.some((e) => e.playerId === ac.meId)) throw new Error("Already in.");
    if (ac.me.balance < bet.stake) throw new Error(`Joining costs the ${money(bet.stake)} stake.`);
    ac.me.balance -= bet.stake;
    bet.entries.push({ playerId: ac.meId, name: ac.me.profile.name, pick: String(a.pick ?? "").slice(0, 40) });
    return "You're in. Escrow holds the stakes.";
  },

  async betSettle(ac, a) {
    const bet = ac.world.bets.find((b) => b.id === Number(a.betId));
    if (!bet || bet.settled) throw new Error("Bet closed.");
    if (bet.creatorId !== ac.meId && !ac.L.me.isHost) throw new Error("Only the bet's creator (or host) settles it.");
    bet.settled = true; bet.winnerName = String(a.winnerName ?? "").slice(0, 40);
    const potAmt = bet.stake * (bet.entries.length + 1);
    const winners = bet.entries.filter((e) => e.name === bet.winnerName);
    if (bet.winnerName === bet.creatorName) ac.me.balance += 0; // creator share handled below if also winner by name match in players
    for (const tp of ac.L.players) { const s = ac.other(tp.id); if (s && s.profile.name === bet.winnerName) s.balance += Math.floor(potAmt / Math.max(1, winners.length || 1)); }
    await ac.ev("system", `🎲 BET SETTLED — "${bet.desc}" pays ${bet.winnerName || "nobody"}.`, {}, ac.meId);
    return "Settled.";
  },

  async serviceList(ac, a) {
    const kind = String(a.kind ?? "leads");
    const price = clamp(Math.round(posAmt(a.price)), 10, 100_000);
    ac.world.services.push({ id: Date.now() + ri(1, 999), sellerId: ac.meId, sellerName: ac.me.profile.name, kind: kind === "laundry" || kind === "fixer" ? kind : "leads", desc: String(a.desc ?? "").slice(0, 120), price });
    return "Listed on the Basement board. Your price, your reputation.";
  },

  async serviceBuy(ac, a) {
    const svc = ac.world.services.find((s) => s.id === Number(a.serviceId));
    if (!svc) throw new Error("Listing gone.");
    if (svc.sellerId === ac.meId) throw new Error("That's your own listing.");
    if (ac.me.balance < svc.price) throw new Error("Insufficient funds.");
    const seller = ac.other(svc.sellerId); if (!seller) throw new Error("Seller gone.");
    ac.me.balance -= svc.price; seller.balance += svc.price;
    if (svc.kind === "leads") {
      const keys = Object.keys(PERSONA_MAP).filter((k) => !PERSONA_MAP[k]!.sting);
      const key = pick(keys); const persona = PERSONA_MAP[key]!;
      ac.me.queue.unshift({ id: `svc${Date.now()}`, personaKey: key, name: persona.name, hint: `Bought from ${svc.sellerName}. ${persona.hint}`, kind: persona.vertical });
    } else if (svc.kind === "laundry") {
      ac.me.stance["svc:laundry"] = (ac.me.stance["svc:laundry"] ?? 0) + 1;
    } else {
      ac.me.fixerAccess = true;
    }
    seller.stance[`p:${ac.meId}`] = clamp((seller.stance[`p:${ac.meId}`] ?? 0) + 2, -50, 100);
    return `Bought from ${svc.sellerName}. ${svc.kind === "leads" ? "Lead added to your queue." : svc.kind === "laundry" ? "Your next offshore hop is fee-free." : "Fixer access granted."}`;
  },

  async auctionBid(ac, a) {
    const auc = ac.world.auction; if (!auc) throw new Error("No live auction.");
    const amount = clamp(Math.round(posAmt(a.amount)), 1, 1_000_000);
    const cur = auc.bids[String(ac.meId)] ?? 0;
    const top = Math.max(0, ...Object.values(auc.bids));
    if (amount <= top) throw new Error(`Top bid is ${money(top)} — beat it.`);
    if (ac.me.balance < amount - cur) throw new Error("Insufficient funds for that bid.");
    ac.me.balance -= amount - cur;
    // refund previous top bidder
    const prevTop = Object.entries(auc.bids).sort((x, y) => y[1] - x[1])[0];
    if (prevTop && Number(prevTop[0]) !== ac.meId) { const prev = ac.other(Number(prevTop[0])); if (prev) prev.balance += prevTop[1]; }
    auc.bids[String(ac.meId)] = amount;
    return `Top bid: yours at ${money(amount)}. Outbid refunds are instant.`;
  },

  async draftPick(ac, a) {
    const d = ac.world.draft; if (!d) throw new Error("No draft running.");
    const turnPlayer = d.order[d.turnIdx % d.order.length];
    if (turnPlayer !== ac.meId) throw new Error("Not your pick — the snake draft is ordered.");
    const cid = String(a.coworkerId ?? "");
    const cw = COWORKERS.find((c) => c.id === cid); if (!cw) throw new Error("Unknown coworker.");
    const taken = Object.values(d.picked).flat();
    if (taken.includes(cid)) throw new Error("Already drafted.");
    if (ac.me.crew.some((c) => c.coworkerId === cid)) throw new Error("Already on your crew.");
    ac.me.crew.push({ coworkerId: cid, loyalty: ri(45, 75), wage: Math.round(cw.skill * 6) });
    d.picked[String(ac.meId)] = [...(d.picked[String(ac.meId)] ?? []), cid];
    d.turnIdx++;
    await ac.ev("system", `📋 DRAFT — ${ac.me.profile.name} drafts ${cw.name} (Season ${d.season}).`, {}, ac.meId);
    return `${cw.name} joins your crew at ${money(ac.me.crew[ac.me.crew.length - 1]!.wage)}/day.`;
  },

  async hireCrew(ac, a) {
    const cid = String(a.coworkerId ?? "");
    const cw = COWORKERS.find((c) => c.id === cid); if (!cw) throw new Error("Unknown coworker.");
    if (ac.me.crew.some((c) => c.coworkerId === cid)) throw new Error("Already on your crew.");
    const wage = Math.round(cw.skill * 9); // open-market hires cost more than draft picks
    ac.me.crew.push({ coworkerId: cid, loyalty: ri(35, 60), wage });
    ac.me.fedCase = clamp(ac.me.fedCase + 0.5, 0, 130);
    return `${cw.name} hired at ${money(wage)}/day. Crew feed your center income — and their loyalty decides what they say if they're ever arrested.`;
  },

  async fireCrew(ac, a) {
    const cid = String(a.coworkerId ?? "");
    const member = ac.me.crew.find((c) => c.coworkerId === cid);
    if (!member) throw new Error("Not on your crew.");
    ac.me.crew = ac.me.crew.filter((c) => c.coworkerId !== cid);
    if (member.loyalty < 40 && Math.random() < 0.35) {
      bumpFed(ac, ac.me, 6, 1);
      return `${coworkerName(cid)} walked — and talked. Low-loyalty crew are a leak. Case +6.`;
    }
    return `${coworkerName(cid)} let go quietly.`;
  },
};

// ---------- verbs: empire / center ----------
export const empireVerbs: Record<string, (ac: AC, a: Record<string, unknown>) => Promise<string>> = {
  async centerStage(ac) {
    const me = ac.me;
    const next = me.center.stage + 1;
    if (next > 4) throw new Error("Stage 4 is the ceiling — a full HQ.");
    const cost = [0, 1500, 6000, 18000, 45000][next]!;
    if (me.balance < cost) throw new Error(`Stage ${next} costs ${money(cost)}.`);
    me.balance -= cost; me.center.stage = next;
    await ac.ev("news", `🏢 EMPIRE — ${me.profile.name}'s operation ${next === 1 ? "opens in a spare room" : next === 2 ? "takes a rented office" : next === 3 ? "takes a whole floor" : "becomes an HQ with its name on the door"}. Rent, wages, and raid exposure all just went up together.`, {}, ac.meId);
    return `Stage ${next} open. Daily income and daily costs both scale from the Empire screen.`;
  },

  async centerBuy(ac, a) {
    const piece = CENTER_PIECES[String(a.piece ?? "")]; if (!piece) throw new Error("Unknown piece.");
    if (ac.me.center.stage < piece.minStage) throw new Error(`Needs center stage ${piece.minStage}.`);
    if (ac.me.balance < piece.price) throw new Error(`${piece.name} costs ${money(piece.price)}.`);
    ac.me.balance -= piece.price;
    ac.me.center.pieces.push(String(a.piece));
    if (String(a.piece) === "soundproof") ac.me.fedCase = clamp(ac.me.fedCase - 5, 0, 130);
    return `${piece.name} installed. It earns — and it's on the forfeiture list if they ever come.`;
  },

  async centerStaff(ac, a) {
    const cid = String(a.coworkerId ?? "");
    if (!ac.me.crew.some((c) => c.coworkerId === cid)) throw new Error("Staff your center from your own crew.");
    if (ac.me.center.staff.includes(cid)) throw new Error("Already staffing.");
    ac.me.center.staff.push(cid);
    const vertical = String(a.vertical ?? "");
    if (vertical) ac.me.staffVerticals[cid] = vertical; // SP: department assignment — 3+ in one vertical pays a specialization bonus
    return `${coworkerName(cid)} now works your center${vertical ? ` on the ${vertical} desk` : ""}. Their loyalty is the whole security model.`;
  },

  async centerName(ac, a) {
    ac.me.center.name = String(a.name ?? "").trim().slice(0, 40);
    return "Named. It has a name on the door now — which means it has a name for the warrant too.";
  },

  async quitSal(ac) {
    const me = ac.me;
    if (me.center.stage < 1) throw new Error("Open your Stage 1 center first — then you can walk.");
    if (me.center.independent) throw new Error("Already independent.");
    me.center.independent = true;
    ac.world.rivalSal = true; ac.world.rivalName = "Sal's New Floor"; // SP: Sal becomes the rival boss, with a real net worth
    await ac.ev("news", `🚪 INDEPENDENT — ${me.profile.name} quit Sal's floor and went out on their own. Quotas are over. Sal, sources say, is already poaching their regulars — and he's opening a rival floor across town. The race just got personal.`, {}, ac.meId);
    await ac.msg(`sal:${ac.meId}`, "Salvatore 'Sal' Romano", "So that's it? Fine. FINE. Just remember who taught you the Medicare script. And kid — when the van comes, it comes to YOUR door now.");
    return "You're independent. No quota, no Sal — your center is the whole game now.";
  },

  async syndicateFound(ac, a) {
    if (ac.world.syndicate) throw new Error("The room already has a syndicate center.");
    if (ac.me.balance < 2500) throw new Error("Founding the co-owned center costs $2,500.");
    ac.me.balance -= 2500;
    ac.world.syndicate = { owners: [ac.meId], stage: 1, pieces: [], staff: [], balance: 0, name: String(a.name ?? "The Syndicate").slice(0, 40) };
    await ac.ev("news", `🤝 SYNDICATE — ${ac.me.profile.name} founded a co-owned center: "${ac.world.syndicate.name}". Shared costs, shared income, shared raid.`, {}, ac.meId);
    return "Syndicate founded. Partners join from the Empire screen.";
  },

  async syndicateJoin(ac) {
    const s = ac.world.syndicate; if (!s) throw new Error("No syndicate yet.");
    if (s.owners.includes(ac.meId)) throw new Error("Already an owner.");
    if (ac.me.balance < 1200) throw new Error("Buy-in is $1,200.");
    ac.me.balance -= 1200; s.balance += 1200; s.owners.push(ac.meId);
    return "You're an owner. The raid, when it comes, has your name on it too.";
  },

  async syndicateFund(ac, a) {
    const s = ac.world.syndicate; if (!s?.owners.includes(ac.meId)) throw new Error("Owners only.");
    const amount = clamp(Math.round(posAmt(a.amount)), 10, 1_000_000);
    if (ac.me.balance < amount) throw new Error("Insufficient funds.");
    ac.me.balance -= amount; s.balance += amount;
    return `Syndicate treasury: ${money(s.balance)}.`;
  },

  async syndicateBuy(ac, a) {
    const s = ac.world.syndicate; if (!s?.owners.includes(ac.meId)) throw new Error("Owners only.");
    const piece = CENTER_PIECES[String(a.piece ?? "")]; if (!piece) throw new Error("Unknown piece.");
    if (s.balance < piece.price) throw new Error(`The treasury needs ${money(piece.price)} for that.`);
    s.balance -= piece.price; s.pieces.push(String(a.piece));
    await ac.ev("system", `🏢 SYNDICATE — ${ac.me.profile.name} bought "${piece.name}" for the co-owned center.`, {}, ac.meId);
    return `${piece.name} installed at the syndicate center.`;
  },

  async syndicateStage(ac) {
    const s = ac.world.syndicate; if (!s?.owners.includes(ac.meId)) throw new Error("Owners only.");
    const next = s.stage + 1; if (next > 4) throw new Error("Max stage.");
    const cost = [0, 0, 6000, 18000, 45000][next]!;
    if (s.balance < cost) throw new Error(`Stage ${next} costs the treasury ${money(cost)}.`);
    s.balance -= cost; s.stage = next;
    return `Syndicate center is now Stage ${next}. Bigger income, bigger target.`;
  },

  async syndicateWithdraw(ac) {
    const s = ac.world.syndicate; if (!s?.owners.includes(ac.meId)) throw new Error("Owners only.");
    const share = Math.floor(s.balance / s.owners.length);
    if (share <= 0) throw new Error("Treasury's dry.");
    s.balance -= share; ac.me.balance += share;
    return `Withdrew your ${money(share)} share.`;
  },

  async buyLifestyle(ac, a) {
    const item = LIFESTYLE.find((l) => l.id === String(a.itemId ?? ""));
    if (!item) throw new Error("Unknown item.");
    if (ac.me.lifestyle.includes(item.id)) throw new Error("Already owned.");
    if (ac.me.balance < item.price) throw new Error(`${item.name} costs ${money(item.price)}.`);
    ac.me.balance -= item.price; ac.me.lifestyle.push(item.id);
    ac.me.stress = clamp(ac.me.stress - item.stress, 0, 100);
    return `${item.name} acquired. Stress down. It's also, now and forever, a named line on a future forfeiture list.`;
  },

  async basementBuyback(ac) {
    if (!ac.me.confiscated.includes("basement")) throw new Error("Your Basement access is intact.");
    const price = ac.me.ricoUnlocked ? 300 : 500; // SP: Rico's jail-legacy discount
    if (ac.me.balance < price) throw new Error(`A fresh Basement line costs ${money(price)}${ac.me.ricoUnlocked ? " — Rico's rate" : ""}.`);
    ac.me.balance -= price;
    ac.me.confiscated = ac.me.confiscated.filter((c) => c !== "basement");
    return "New Basement credentials, new dead-drop. The old ones are evidence.";
  },
};

// ---------- the `act` dispatcher + room/chat actions ----------
const ALL_VERBS = { ...callVerbs, ...fedVerbs, ...moneyVerbs, ...roomVerbs, ...empireVerbs, ...spVerbs };

const actRequest = z.object({
  code: z.string().min(4).max(8),
  token: z.string().min(8).max(80),
  kind: z.string().min(1).max(40),
  args: z.record(z.string(), z.unknown()).default({}),
});
const actResponse = z.object({ ok: z.literal(true), note: z.string() });
type ActOk = z.infer<typeof actResponse>;

async function withRoom(ctx: Ctx, args: { code: string; token: string }, fn: (ac: AC) => Promise<string>, opts?: { requireLive?: boolean }): Promise<ActOk> {
  const db = ctx.db<typeof schema>();
  const L = await loadAuthed(db, args.code, args.token);
  if (!L) throw new Error("Session not found — rejoin the room.");
  if (opts?.requireLive && L.room.phase !== "live") {
    if (L.room.phase === "paused") throw new Error("The host paused this world — gameplay is frozen until they resume it. Chat still works.");
    if (L.room.phase === "lobby") throw new Error("The season hasn't started yet — the host starts it from the waiting room.");
    throw new Error("This season has ended — the Trophy Wall keeps the receipts.");
  }
  await runTick(db, L);
  // Persist the tick BEFORE the verb runs: runTick already posted its
  // events/messages to the DB, so if the verb throws, leaving the world
  // document pre-tick would make the next request re-run the same day
  // boundary and duplicate the rollover's messages (witnessed in the
  // pre-freeze sweep: a failed startCall after a boundary crossing posted
  // the Panama landing and the quota verdict twice).
  await saveAll(db, L);
  const ac: AC = {
    db, L, me: L.myState, meId: L.me.id, world: L.world, day: dayIndexOf(L.world.clockMin),
    ev: (kind, text, data, actorId) => postEvent(db, L.room, L.world, kind, text, data ?? {}, actorId),
    msg: (thread, senderName, body, senderId) => postMessage(db, L.room, thread, senderName, body, senderId ?? null),
    other: (id) => L.states.get(id),
  };
  const note = await fn(ac);
  await saveAll(db, L);
  ctx.invalidateQueries();
  return { ok: true, note };
}

// ---------- Messages free-text responders (never-repeat, with memory) ----------
// Every NPC reply in a Messages thread is drawn with pickFresh against the
// player's per-NPC chat memory: a line already sent in that thread is never
// sent again, a question the NPC asked carries its topic in `pending` until
// the player answers it (yes/no/repeat-answers are acknowledged, never
// re-asked), and topics are marked covered so the conversation keeps moving.
// Memory lives in each operator's own state document, so every operator's
// threads are independent in a shared room — no cross-operator leakage.
function chatMemFor(me: PlayerState, key: string): ChatMem {
  me.chatMem ??= {};
  return (me.chatMem[key] ??= { used: [], pending: "", covered: [] });
}
function say(mem: ChatMem, line: string): string {
  mem.used.push(line);
  if (mem.used.length > 150) mem.used.splice(0, mem.used.length - 150);
  return line;
}
const YESISH = /^(yes|yeah|yep|yup|sure|ok|okay|mhm|uh huh|i did|i am|i will|i have|i ate|of course|definitely)\b/;
const NOISH = /^(no|nope|nah|not yet|not really|i didn'?t|i haven'?t|i don'?t|i can'?t|i won'?t)\b/;
const REPEAT_ANSWER = /\b(i said|i told you|already told|i just said|already answered|like i said)\b/;
const GREETING = /^(hi|hey|hello|yo|good morning|good afternoon|morning|sup)\b/;
const THANKS = /\b(thank|thanks|thx|appreciate)\b/;
const BYE = /\b(bye|goodbye|good night|goodnight|gotta go|talk later|see you)\b/;
const PROFANE = /\b(fuck|shit|bitch|damn you|asshole)\b/;

function momReply(ac: AC, body: string): string {
  const me = ac.me;
  const mem = chatMemFor(me, "mom");
  const lower = body.toLowerCase().trim();
  // SP topic memory: money, jail, love, food come back around (callback below)
  for (const topic of ["money", "jail", "love", "food"]) {
    if (lower.includes(topic === "food" ? "eat" : topic) || (topic === "food" && lower.includes("dinner")) || (topic === "jail" && (lower.includes("police") || lower.includes("fed")))) {
      if (!me.momTopics.includes(topic)) me.momTopics.push(topic);
    }
  }
  const cover = (t: string) => { if (!mem.covered.includes(t)) mem.covered.push(t); };
  let reply: string | null = null;
  let answeredTopic = "";
  if (PROFANE.test(lower)) {
    reply = pickFresh(mem.used, MOM_LINES.scold);
  } else if (mem.pending && MOM_TOPICS[mem.pending]) {
    const topic = MOM_TOPICS[mem.pending]!;
    if (REPEAT_ANSWER.test(lower) || YESISH.test(lower)) {
      reply = pickFresh(mem.used, REPEAT_ANSWER.test(lower) ? [...MOM_LINES.heardYou, ...topic.yes] : topic.yes);
      answeredTopic = mem.pending; mem.pending = ""; cover(answeredTopic);
    } else if (NOISH.test(lower)) {
      reply = pickFresh(mem.used, topic.no);
      answeredTopic = mem.pending; mem.pending = ""; cover(answeredTopic);
    }
  }
  if (reply === null && REPEAT_ANSWER.test(lower)) reply = pickFresh(mem.used, MOM_LINES.heardYou);
  if (reply === null && THANKS.test(lower)) reply = pickFresh(mem.used, MOM_LINES.thanks);
  if (reply === null && lower.length <= 40 && GREETING.test(lower)) reply = pickFresh(mem.used, MOM_LINES.greet);
  if (reply === null && BYE.test(lower)) reply = pickFresh(mem.used, MOM_LINES.bye);
  if (reply === null && lower.includes("love")) reply = pickFresh(mem.used, MOM_LINES.love);
  if (reply === null && (lower.includes("jail") || lower.includes("police") || lower.includes("fed") || lower.includes("arrest"))) reply = pickFresh(mem.used, MOM_LINES.worry);
  if (reply === null) {
    // topic routing: the player's own words pick the thread's next beat
    const topicHit =
      /\b(eat|ate|eating|food|dinner|lunch|breakfast|hungry|greens|cook|meal)\b/.test(lower) ? "food"
      : /\b(sleep|slept|tired|awake|bed|nap|rest)\b/.test(lower) ? "sleep"
      : /\b(work|job|boss|quota|shift|phones|floor)\b/.test(lower) ? "work"
      : /\b(money|rent|bills?|broke|pay|paid|cash|debt)\b/.test(lower) ? "money"
      : /\b(sick|hurt|doctor|health|pain|tired body|checkup)\b/.test(lower) ? "health"
      : /\b(church|cousin|auntie|home|house|street|neighbor|visit|sunday)\b/.test(lower) ? "home"
      : "";
    if (topicHit && MOM_TOPICS[topicHit]) {
      cover(topicHit);
      reply = pickFresh(mem.used, MOM_TOPICS[topicHit]!.talk);
    }
  }
  if (reply === null && /\b(lol|haha|funny|joke|😂)\b/.test(lower)) reply = pickFresh(mem.used, MOM_LINES.laugh);
  if (reply === null && /\b(rain|weather|storm|snow|hot|cold|sunny)\b/.test(lower)) reply = pickFresh(mem.used, MOM_LINES.weather);
  if (reply === null && lower.includes("?")) reply = pickFresh(mem.used, MOM_LINES.question);
  if (reply === null && YESISH.test(lower)) reply = pickFresh(mem.used, MOM_LINES.yesGeneric);
  if (reply === null && NOISH.test(lower)) reply = pickFresh(mem.used, MOM_LINES.noGeneric);
  // emotions tint: a worried Mom (the engine heard about the arrest before
  // anyone called her) sometimes answers from the worried pool instead
  if (reply === null) {
    const emo = emoOf(ac.world, "mom");
    if ((emo.e === "sadness" || emo.e === "fear") && emo.i >= 50 && Math.random() < 0.45) reply = pickFresh(mem.used, MOM_LINES.worried);
  }
  if (reply === null) {
    // rotation fallback: ask about the next topic she hasn't covered yet —
    // the question lands in `pending`, so the player's answer gets heard
    const nextTopic = Object.keys(MOM_TOPICS).find((t) => !mem.covered.includes(t) && t !== mem.pending);
    if (nextTopic && !mem.pending) {
      mem.pending = nextTopic; cover(nextTopic);
      reply = pickFresh(mem.used, MOM_TOPICS[nextTopic]!.ask);
    } else {
      reply = pickFresh(mem.used, MOM_LINES.general);
    }
  }
  // SP callback: an older topic resurfaces — rotated so the same callback
  // never fires twice in a row, and never about the topic just answered
  const cbTopic = me.momTopics.find((t) => t !== answeredTopic && t !== mem.pending);
  if (cbTopic && me.momTopics.length > 1 && Math.random() < 0.3) {
    me.momTopics = [...me.momTopics.filter((t) => t !== cbTopic), cbTopic];
    const templates = [
      `And baby — about the ${cbTopic} thing from before. It's still on my heart. It'll keep till Sunday.`,
      `I keep coming back to the ${cbTopic} thing, baby. It's on the list I pray over. You're on it too. The good part of the list.`,
      `Oh — and the ${cbTopic} thing. We never finished that. It'll keep, but it's keeping loudly.`,
    ];
    const tpl = pickFresh(mem.used, templates);
    mem.used.push(tpl); // record the bare template too, so it can't resurface attached to a different line
    reply = `${reply} ${tpl}`;
  }
  me.stress = clamp(me.stress - 3, 0, 100);
  return say(mem, reply);
}

function salReply(ac: AC, body: string): string {
  const me = ac.me;
  const mem = chatMemFor(me, "sal");
  const lower = body.toLowerCase().trim();
  let reply: string;
  if (PROFANE.test(lower)) reply = pickFresh(mem.used, ["Watch it. I run a floor, not a locker room. Save the vocabulary for the marks.", "You talk to the customers like that too? Because that would explain some numbers I've seen."]);
  else if (lower.length <= 40 && GREETING.test(lower)) reply = pickFresh(mem.used, SAL_LINES.greet);
  else if (THANKS.test(lower)) reply = pickFresh(mem.used, SAL_LINES.thanks);
  else if (BYE.test(lower)) reply = pickFresh(mem.used, SAL_LINES.bye);
  else if (lower.includes("quota")) reply = pickFresh(mem.used, SAL_LINES.quota);
  else if (lower.includes("fed") || lower.includes("van") || lower.includes("heat") || lower.includes("police")) reply = pickFresh(mem.used, SAL_LINES.fed);
  else if (lower.includes("advice") || lower.includes("help") || lower.includes("how")) reply = pickFresh(mem.used, SAL_LINES.advice);
  else if (me.todayEarned >= 400 && Math.random() < 0.6) reply = pickFresh(mem.used, SAL_LINES.pace);
  else if (ac.world.salMood.kind === "sour" && Math.random() < 0.4) reply = pickFresh(mem.used, SAL_LINES.genericSour);
  else reply = pickFresh(mem.used, SAL_LINES.generic);
  return say(mem, reply);
}

function coworkerReply(ac: AC, cid: string, body: string): { reply: string; followUp?: string; profane: boolean } {
  const me = ac.me;
  const mem = chatMemFor(me, cid);
  const lower = body.toLowerCase().trim();
  if (PROFANE.test(lower)) {
    me.stance[cid] = (me.stance[cid] ?? 0) - 8;
    return { reply: say(mem, pickFresh(mem.used, COWORKER_LINES.profane)), profane: true };
  }
  let followUp: string | undefined;
  if (lower.includes("informant") || lower.includes("snitch") || /\bci\b/.test(lower)) {
    followUp = say(mem, pickFresh(mem.used, cid === ac.world.informantId ? COWORKER_LINES.informantSelf : COWORKER_LINES.informantOther));
  }
  const stance = me.stance[cid] ?? 0;
  const emo = emoOf(ac.world, cid);
  let reply: string;
  if (lower.length <= 40 && GREETING.test(lower)) reply = pickFresh(mem.used, COWORKER_LINES.greet);
  else if (THANKS.test(lower)) reply = pickFresh(mem.used, COWORKER_LINES.thanks);
  else if (BYE.test(lower)) reply = pickFresh(mem.used, COWORKER_LINES.bye);
  else if (lower.includes("van") || lower.includes("fed") || lower.includes("heat")) reply = pickFresh(mem.used, COWORKER_LINES.van);
  else if (lower.includes("cover") || lower.includes("swap") || lower.includes("help")) reply = pickFresh(mem.used, COWORKER_LINES.cover);
  else if (lower.includes("quota") || lower.includes("work") || lower.includes("shift")) reply = pickFresh(mem.used, COWORKER_LINES.work);
  else if (lower.includes("sal")) reply = pickFresh(mem.used, COWORKER_LINES.sal);
  else if (lower.includes("money") || lower.includes("pay") || lower.includes("broke")) reply = pickFresh(mem.used, COWORKER_LINES.money);
  else if ((emo.e === "fear" || emo.e === "anger" || emo.e === "sadness" || emo.e === "embarrassment") && emo.i >= 45) reply = pickFresh(mem.used, COWORKER_LINES.rattled);
  else if ((emo.e === "joy" || emo.e === "pride" || emo.e === "affection") && emo.i >= 55 && Math.random() < 0.5) reply = pickFresh(mem.used, COWORKER_LINES.warm);
  else if (stance > 15) reply = pickFresh(mem.used, COWORKER_LINES.ally);
  else if (stance < -15) reply = pickFresh(mem.used, COWORKER_LINES.hostile);
  else reply = pickFresh(mem.used, COWORKER_LINES.neutral);
  return { reply: say(mem, reply), followUp, profane: false };
}

export const gameActions = {
  act: defineAction({
    description: "Runs one gameplay verb (call, trade, transfer, accusation, empire purchase, social move) inside the player's room.",
    request: actRequest,
    response: actResponse,
    async handler(ctx, args): Promise<ActOk> {
      const verb = ALL_VERBS[args.kind];
      if (!verb) throw new Error(`Unknown action: ${args.kind}`);
      return withRoom(ctx, args, (ac) => verb(ac, args.args), { requireLive: true });
    },
  }),

  hostControl: defineAction({
    description: "Host-only room controls: start the season, pause or resume the world clock, remove a player, or end the season.",
    request: z.object({
      code: z.string().min(4).max(8), token: z.string().min(8).max(80),
      action: z.enum(["start", "pause", "resume", "remove", "endSeason"]),
      targetId: z.number().optional(),
    }),
    response: actResponse,
    async handler(ctx, args): Promise<ActOk> {
      const db = ctx.db<typeof schema>();
      const L = await loadAuthed(db, args.code, args.token);
      if (!L) throw new Error("Session not found.");
      if (L.me.isHost !== 1) throw new Error("Only the host runs this room.");
      if (args.action === "start") {
        L.room.phase = "live";
        L.world.lastTickMs = Date.now();
        if (L.world.scriptOptions.length === 0) { L.world.scriptOptions = rollScriptOptions(); L.world.scriptDay = 1; }
        const day = dayIndexOf(L.world.clockMin);
        for (const tp of L.players) { const s = L.states.get(tp.id); if (s) genQueue(L.world, s, tp.id, day); }
        const ids = L.players.filter((p) => p.removed === 0).map((p) => p.id);
        const order: number[] = [];
        for (let r = 0; r < 3; r++) { const round = r % 2 === 0 ? ids : [...ids].reverse(); order.push(...round); }
        L.world.draft = { season: 1, order, turnIdx: 0, picked: {} };
        // Season 1's table goal is set here, at the start (later seasons
        // get theirs from seasonEnd): creating it in the day-1 rollover put
        // it in front of seasonEnd's reset, which wiped it in the same call.
        if (!L.world.tableGoal) L.world.tableGoal = tableGoalFor(ids.length, L.world.seasonLen);
        await postEvent(db, L.room, L.world, "news", `📞 SEASON 1 IS LIVE — Sal's floor opens with ${ids.length} operator${ids.length === 1 ? "" : "s"} on the phones. The season runs ${L.world.seasonLen} days. The draft board is open, quotas are posted, and Operation Dead Air is already listening.`, {});
        await postMessage(db, L.room, "group", "Salvatore 'Sal' Romano", "Season's live. Draft your crews, mind the quota law — quotas climb 10% a tier, payouts climb 15%. I printed it. It's fair. WORK.");
      } else if (args.action === "pause") {
        L.room.phase = "paused"; L.world.lastTickMs = Date.now();
      } else if (args.action === "resume") {
        L.room.phase = "live"; L.world.lastTickMs = Date.now();
      } else if (args.action === "remove") {
        const target = L.players.find((p) => p.id === args.targetId);
        if (!target || target.id === L.me.id) throw new Error("Pick another player to remove.");
        await db.update(schema.players).set({ removed: 1 }).where(eq(schema.players.id, target.id));
        const ts = L.states.get(target.id);
        await postEvent(db, L.room, L.world, "system", `🚪 ${ts?.profile.name ?? "An operator"} was removed from the floor by the host.`, {}, target.id);
      } else if (args.action === "endSeason") {
        L.room.phase = "ended";
        await postEvent(db, L.room, L.world, "news", `🏁 The host closed the season. The Trophy Wall keeps the receipts.`, {});
      }
      await saveAll(db, L);
      ctx.invalidateQueries();
      return { ok: true, note: `Host action: ${args.action}` };
    },
  }),

  sendChat: defineAction({
    description: "Sends a chat message in a room thread (group chat, player DM, or an NPC thread with a judged scripted reply).",
    request: z.object({
      code: z.string().min(4).max(8), token: z.string().min(8).max(80),
      thread: z.string().min(1).max(60), body: z.string().trim().min(1).max(1000),
    }),
    response: actResponse,
    async handler(ctx, args): Promise<ActOk> {
      return withRoom(ctx, args, async (ac) => {
        const me = ac.me;
        const thread = args.thread;
        const allowed = thread === "group" || thread.startsWith(`sal:${ac.meId}`) || thread.startsWith(`mom:${ac.meId}`) || thread.startsWith(`npc:${ac.meId}:`) || thread.startsWith("dm:");
        if (!allowed) throw new Error("Unknown thread.");
        if (thread.startsWith("dm:")) {
          const parts = thread.split(":").map(Number);
          if (!parts.includes(ac.meId)) throw new Error("Not your thread.");
        }
        await ac.msg(thread, me.profile.name, args.body, ac.meId);
        if (thread.startsWith("sal:")) {
          await ac.msg(thread, "Salvatore 'Sal' Romano", salReply(ac, args.body));
        } else if (thread.startsWith("mom:")) {
          await ac.msg(thread, "Mom", momReply(ac, args.body));
        } else if (thread.startsWith("npc:")) {
          const cid = thread.split(":")[2] ?? "";
          const cw = COWORKERS.find((c) => c.id === cid);
          if (cw) {
            // SP free-text judging applies in threads too: profanity costs you the person
            const { reply, followUp, profane } = coworkerReply(ac, cid, args.body);
            await ac.msg(thread, cw.name, reply);
            if (followUp) await ac.msg(thread, cw.name, followUp);
            if (profane) return "Sent. (That landed badly — stance down. The floor judges free text everywhere, not just on calls.)";
          }
        }
        return "Sent.";
      });
    },
  }),

  reactMessage: defineAction({
    description: "Adds or removes an emoji reaction on a chat message.",
    request: z.object({
      code: z.string().min(4).max(8), token: z.string().min(8).max(80),
      messageId: z.number(), emoji: z.string().min(1).max(8),
    }),
    response: actResponse,
    async handler(ctx, args): Promise<ActOk> {
      const db = ctx.db<typeof schema>();
      const L = await loadAuthed(db, args.code, args.token);
      if (!L) throw new Error("Session not found.");
      const rows = await db.select().from(schema.messages).where(eq(schema.messages.id, args.messageId)).limit(1);
      const row = rows[0]; if (!row || row.roomId !== L.room.id) throw new Error("Message not found.");
      const reactions = JSON.parse(row.reactions) as Record<string, string[]>;
      const name = L.myState.profile.name;
      const list = reactions[args.emoji] ?? [];
      reactions[args.emoji] = list.includes(name) ? list.filter((n) => n !== name) : [...list, name];
      if (reactions[args.emoji]!.length === 0) delete reactions[args.emoji];
      await db.update(schema.messages).set({ reactions: JSON.stringify(reactions) }).where(eq(schema.messages.id, args.messageId));
      ctx.invalidateQueries();
      return { ok: true, note: "Reaction updated." };
    },
  }),

  reactEvent: defineAction({
    description: "Adds or removes an emoji reaction on a shared News wire item.",
    request: z.object({
      code: z.string().min(4).max(8), token: z.string().min(8).max(80),
      eventId: z.number(), emoji: z.string().min(1).max(8),
    }),
    response: actResponse,
    async handler(ctx, args): Promise<ActOk> {
      const db = ctx.db<typeof schema>();
      const L = await loadAuthed(db, args.code, args.token);
      if (!L) throw new Error("Session not found.");
      const rows = await db.select().from(schema.events).where(eq(schema.events.id, args.eventId)).limit(1);
      const row = rows[0]; if (!row || row.roomId !== L.room.id) throw new Error("Story not found.");
      const data = JSON.parse(row.data) as Record<string, unknown>;
      const reactions = (data.reactions ?? {}) as Record<string, string[]>;
      const name = L.myState.profile.name;
      const list = reactions[args.emoji] ?? [];
      reactions[args.emoji] = list.includes(name) ? list.filter((n) => n !== name) : [...list, name];
      if (reactions[args.emoji]!.length === 0) delete reactions[args.emoji];
      data.reactions = reactions;
      await db.update(schema.events).set({ data: JSON.stringify(data) }).where(eq(schema.events.id, args.eventId));
      ctx.invalidateQueries();
      return { ok: true, note: "Reaction updated." };
    },
  }),

  reportBug: defineAction({
    description: "Delivers a tester bug report as an in-game message to the room host (and echoes it back for copy-paste).",
    request: z.object({
      code: z.string().min(4).max(8), token: z.string().min(8).max(80),
      report: z.string().trim().min(1).max(4000),
    }),
    response: z.object({ ok: z.literal(true), note: z.string(), deliveredTo: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const L = await loadAuthed(db, args.code, args.token);
      if (!L) throw new Error("Session not found.");
      const hostId = L.room.hostPlayerId ?? L.me.id;
      const hostState = L.states.get(hostId);
      await postMessage(db, L.room, `bug:${hostId}`, `🐛 Bug report — ${L.myState.profile.name}`, args.report, L.me.id);
      if (hostId !== L.me.id) await postMessage(db, L.room, `sys:${hostId}`, "Bug Reports", `${L.myState.profile.name} filed a bug report — it's in your Messages under Bug Reports.`);
      ctx.invalidateQueries();
      return { ok: true as const, note: "Report delivered to the host's Messages.", deliveredTo: hostState?.profile.name ?? "the host" };
    },
  }),
};

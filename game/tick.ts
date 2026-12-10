// World ticking: lazy clock advance on every room read/write, market drift,
// NPC floor accrual, day rollover (quota law, jail, center income, drafts,
// auctions), and season rollover (awards ceremony, legacy cards).

import { CHALLENGE_POOL, CONTRACT_POOL, COWORKERS, EARNINGS_BLURBS, FAVOR_POOL, OFFICE_EVENTS, PERSONA_MAP, STICKY_NOTES, WEATHERS, bankById, holidayFor } from "./content";
import {
DAY_MIN, SEASON_MAX, SEASON_MIN, clamp, coworkerName, dateKey, dateLabel, dateOf, dayIndexOf, decayEmotions, emoOf, feel, genQueue, isWeekend, minuteOfDay, money, pick, quotaToday, quotaWithMood, ri, rnd,
rollScriptOptions, seasonDayOf, seasonOf, tableGoalFor,
} from "./engine";
import type { PlayerState, WorldState } from "./types";

export interface TickPlayer { id: number; state: PlayerState }
export interface TickCtx {
  world: WorldState;
  players: TickPlayer[];
  // The room's configured season length (already clamped to the 14–30 law
  // by roomio): the length the NEXT season gets at rollover. The current
  // season's own length lives on the world anchor (world.seasonLen).
  seasonLength: number;
  phase: string;
  pace: number;
  ev: (kind: string, text: string, data?: Record<string, unknown>, actorId?: number) => void;
  msg: (thread: string, senderName: string, body: string, senderId?: number | null) => void;
}

function marketTick(tc: TickCtx) {
  const w = tc.world;
  const day = dayIndexOf(w.clockMin);
  const weekend = isWeekend(day);
  const minute = minuteOfDay(w.clockMin);
  const marketOpen = minute >= 30 && minute <= 420; // stocks trade 9:30 AM–4:00 PM game time
  for (const a of Object.values(w.market)) {
    if (a.dead) continue;
    if (a.kind === "stock" && (weekend || !marketOpen)) continue;
    let change = (Math.random() - 0.5) * 2 * a.vol + a.drift;
    if (a.kind === "coin" && a.hype !== undefined) {
      change += (a.hype - 40) / 40 * 0.02;
      a.hype = clamp(a.hype - 1.2, 0, 100);
    }
    a.price = Math.max(0.01, a.price * (1 + change));
    // SP law: no asset moves more than ±38% in a day, measured off the open
    if (a.open > 0) a.price = clamp(a.price, a.open * 0.62, a.open * 1.38);
    a.drift *= 0.7;
    a.high = Math.max(a.high, a.price); a.low = Math.min(a.low, a.price);
    a.history.push(a.price); if (a.history.length > 48) a.history.shift();
    // the penny coin can die (SP): KVN under eight cents is a coin on life support
    if (a.sym === "KVN" && a.price < 0.08 && Math.random() < 0.25) {
      a.dead = true; a.price = 0.01;
      tc.ev("news", `☠️ KEVINCOIN (KVN) IS DEAD — the penny coin flatlined at a cent. Holders hold a story now. The Gazette is already calling it 'the Kevin standard.'`, {});
    }
  }
  // margin calls: a short that sinks past its margin is force-closed
  for (const tp of tc.players) {
    const p = tp.state;
    for (const [sym, s] of Object.entries(p.shorts)) {
      const a = w.market[sym]; if (!a) { delete p.shorts[sym]; continue; }
      const pnl = (s.entry - a.price) * s.qty;
      if (pnl < -s.margin) {
        p.balance += Math.max(0, s.margin + pnl);
        delete p.shorts[sym];
        tc.msg(`sys:${tp.id}`, "Margin Desk", `🚨 MARGIN CALL — your ${sym} short was force-closed at ${money(a.price)}. The spike ate the margin. That's the whole lesson, and it cost exactly what it cost.`);
        tc.ev("system", `🚨 MARGIN CALL — ${p.profile.name}'s ${sym} short got liquidated by the spike. The desk sends its regards.`, {}, tp.id);
      }
    }
  }
  // limit orders + alerts
  for (const tp of tc.players) {
    const p = tp.state;
    p.limitOrders = p.limitOrders.filter((o) => {
      const a = w.market[o.sym]; if (!a) return false;
      const hit = o.side === "buy" ? a.price <= o.price : a.price >= o.price;
      if (!hit) return true;
      if (o.side === "buy") {
        const cost = o.qty * a.price * 1.005;
        if (p.balance < cost) return true; // resting: a limit order the balance can't cover yet is not a cancelled order
        p.balance -= cost;
        const cur = p.portfolio[o.sym] ?? { qty: 0, avg: 0 };
        cur.avg = (cur.avg * cur.qty + a.price * 1.005 * o.qty) / (cur.qty + o.qty); cur.qty += o.qty;
        p.portfolio[o.sym] = cur;
        tc.msg(`sys:${tp.id}`, "Margin Desk", `Limit BUY filled: ${o.qty} ${o.sym} @ ${money(a.price)}.`);
      } else {
        const cur = p.portfolio[o.sym];
        if (!cur || cur.qty < o.qty) return true; // resting until the position can cover it
        cur.qty -= o.qty;
        const proceeds = o.qty * a.price * 0.995;
        if (a.kind === "coin" && a.pool !== undefined) { const paid = Math.min(proceeds, a.pool); a.pool -= paid; p.balance += paid; }
        else p.balance += proceeds;
        tc.msg(`sys:${tp.id}`, "Margin Desk", `Limit SELL filled: ${o.qty} ${o.sym} @ ${money(a.price)}.`);
      }
      return false;
    });
    for (const al of [...p.alerts]) {
      const a = w.market[al.sym]; if (!a) continue;
      if ((al.dir === "above" && a.price >= al.price) || (al.dir === "below" && a.price <= al.price)) {
        tc.msg(`sys:${tp.id}`, "Margin Desk", `Price alert: ${al.sym} crossed ${money(al.price)} (now ${money(a.price)}).`);
        p.alerts = p.alerts.filter((x) => x.id !== al.id);
      }
    }
  }
}

function coworkerTick(tc: TickCtx) {
  const w = tc.world;
  const day = dayIndexOf(w.clockMin);
  if (isWeekend(day)) return;
  for (const c of COWORKERS) {
    const st = w.coworkers[c.id]; if (!st) continue;
    // emotions are numbers: a rattled coworker earns less; a joyful one, more
    const emo = emoOf(w, c.id);
    const mult = emo.e === "fear" && emo.i >= 50 ? 0.8 : emo.e === "joy" && emo.i >= 50 ? 1.12 : emo.e === "sadness" && emo.i >= 50 ? 0.9 : 1;
    const earn = st.rate * rnd(0.4, 1.3) * mult;
    st.todayEarned += earn; st.seasonEarned += earn;
  }
}

export function plaqueId(w: WorldState): number {
  return w.plaques.reduce((m, p) => Math.max(m, p.id), 0) + 1;
}
// Legacy perks cash in on Day 1 of the incoming season — which is the
// rollover moment itself. (They used to be banked by seasonEnd AFTER the
// player loop's Day-1 cash-in had already run, so every perk landed a
// full season late.) Rug Royalty becomes a stance flag the next coin
// launch actually consumes.
export function cashLegacyPerks(tc: TickCtx, tp: TickPlayer) {
  const p = tp.state;
  for (const perk of p.legacyPerks) {
    if (perk.startsWith("Seed Money")) { p.balance += 500; tc.msg(`sys:${tp.id}`, "Legacy", "Seed Money perk: +$500 from last season's legend. Spend it louder this time."); }
    if (perk.startsWith("Ghost Start")) { p.fedCase = clamp(p.fedCase - 10, 0, 130); tc.msg(`sys:${tp.id}`, "Legacy", "Ghost Start perk: the new season's case file opens 10 points cooler."); }
    if (perk.startsWith("Floor Legend")) { p.cred = clamp(p.cred + 5, 0, 100); }
    if (perk.startsWith("Rug Royalty")) { p.stance["rugRoyalty"] = 1; tc.msg(`sys:${tp.id}`, "Legacy", "Rug Royalty perk banked: your next coin launch opens at +10 hype."); }
  }
  p.legacyPerks = [];
}

function seasonEnd(tc: TickCtx, endedSeason: number) {
  const w = tc.world;
  const ps = tc.players;
  const byEarned = [...ps].sort((a, b) => b.state.seasonEarned - a.state.seasonEarned);
  const top = byEarned[0];
  if (top && top.state.seasonEarned > 0) w.plaques.push({ id: plaqueId(w), title: "Biggest Bag", holder: top.state.profile.name, detail: `${money(top.state.seasonEarned)} earned in Season ${endedSeason}`, season: endedSeason });
  // Season-scoped, like the awards themselves: a capture three seasons ago
  // does not disqualify a clean season, and last season's rug pulls do not
  // re-win this season's crown. Older saves without the counters fall back
  // to the lifetime totals for this one transition, then reset clean.
  const seasonCaptures = (p: PlayerState) => p.seasonCaptures ?? p.captures;
  const seasonRugs = (p: PlayerState) => p.seasonRugPulls ?? p.stats.rugPulls;
  const lastFree = ps.filter((p) => seasonCaptures(p.state) === 0).sort((a, b) => b.state.seasonEarned - a.state.seasonEarned)[0];
  if (lastFree) w.plaques.push({ id: plaqueId(w), title: "Last Free", holder: lastFree.state.profile.name, detail: `Never caught through Season ${endedSeason}`, season: endedSeason });
  const rug = [...ps].sort((a, b) => seasonRugs(b.state) - seasonRugs(a.state))[0];
  if (rug && seasonRugs(rug.state) > 0) w.plaques.push({ id: plaqueId(w), title: "Rug King", holder: rug.state.profile.name, detail: `${seasonRugs(rug.state)} rug pull${seasonRugs(rug.state) === 1 ? "" : "s"} in Season ${endedSeason}`, season: endedSeason });
  const ghost = [...ps].sort((a, b) => a.state.fedCase - b.state.fedCase)[0];
  if (ghost && !ghost.state.titles.includes("The Ghost")) ghost.state.titles.push("The Ghost");
  // Escrow does not strand at the boundary: an untaken pot, unsettled bets,
  // and unclaimed bounties refund their posters/contributors in full.
  if (w.pot && !w.pot.done && w.pot.total > 0) {
    for (const [pid, amt] of Object.entries(w.pot.contributions)) {
      const holder = ps.find((x) => x.id === Number(pid));
      if (holder && amt > 0) holder.state.balance += amt;
    }
    tc.ev("system", `🏆 POT REFUNDED — nobody closed a corporate op in Season ${endedSeason}, so the ${money(w.pot.total)} pot went back to its contributors.`, {});
  }
  w.pot = null;
  for (const bet of w.bets) {
    if (bet.settled) continue;
    bet.settled = true; bet.winnerName = "refunded — season ended";
    const creator = ps.find((x) => x.id === bet.creatorId);
    if (creator) creator.state.balance += bet.stake;
    for (const e of bet.entries) { const holder = ps.find((x) => x.id === e.playerId); if (holder) holder.state.balance += bet.stake; }
  }
  for (const bounty of w.bounties) {
    if (bounty.claimedBy) continue;
    const poster = ps.find((x) => x.id === bounty.posterId);
    if (poster) poster.state.balance += bounty.amount;
  }
  w.bounties = w.bounties.filter((b) => b.claimedBy);
  for (const tp of ps) {
    const p = tp.state;
    w.legacyCards.push({ playerName: p.profile.name, season: endedSeason, earned: p.seasonEarned, biggestBag: p.stats.biggestBag, captures: p.captures, ending: p.status === "lifer" ? "Serving life" : p.status === "fugitive" ? "On the run" : p.status === "jailed" ? "Inside" : "Still free" });
    // legacy perks banked into the next season (SP NG+): earned, capped at 3.
    // The Seed Money bar was $10,000 of season earnings calibrated to a
    // 7-day season; it scales with the ending season's length so the bar
    // means the same season at 14–30 days.
    const seedBar = Math.round((10000 * w.seasonLen) / 7);
    const perk = seasonCaptures(p) === 0 ? "Ghost Start — the new season opens with a cooler case file (−10 federal case)" : p.seasonEarned >= seedBar ? "Seed Money — +$500 waiting on Day 1 of the new season" : seasonRugs(p) > 0 ? "Rug Royalty — your next coin opens at +10 hype" : "Floor Legend — +5 cred to open the new season";
    if (!p.legacyPerks.includes(perk) && p.legacyPerks.length < 3) p.legacyPerks.push(perk);
    p.seasonEarned = 0; p.seasonCaptures = 0; p.seasonRugPulls = 0; p.endedSeason = endedSeason;
    cashLegacyPerks(tc, tp); // Day 1 of the incoming season is now
    // Strikes are a SEASON stat, like seasonEarned: the count resets with
    // the quotas and the draft. (They used to carry across the boundary, so
    // a Season-2 operator opened at "Strike 8" with no stated limit — the
    // count read like it was climbing toward a firing that does not exist.
    // Strikes are cred-only pressure BY DESIGN: −5 cred each, cred floored
    // at 0, no strike limit, no termination — capture is what ends a run.)
    p.strikes = 0;
  }
  for (const st of Object.values(w.coworkers)) st.seasonEarned = 0;
  // The incoming season, under the SEASON LENGTH LAW (14–30 days): the
  // anchor flips to today with the room's configured length, corp earnings
  // re-roll across the new season (earningsDay used to be set to 99 after
  // its first print and never re-rolled, so "once a season" earnings only
  // ever printed in Season 1), and the new season's table goal is created
  // HERE — it used to be created earlier in dayRollover and then wiped by
  // this function's own reset below, so no season ever actually kept one.
  const nextLen = clamp(tc.seasonLength, SEASON_MIN, SEASON_MAX);
  w.seasonNo = endedSeason + 1;
  w.seasonStartDay = dayIndexOf(w.clockMin);
  w.seasonLen = nextLen;
  for (const c of Object.values(w.corps)) c.earningsDay = ri(2, Math.max(2, nextLen - 1));
  w.tableGoal = tableGoalFor(ps.length, nextLen);
  tc.ev("news", `🏆 SEASON ${endedSeason} AWARDS — ${top ? `${top.state.profile.name} takes Biggest Bag` : "season closed"}. Full plaques are on the Trophy Wall. Season ${endedSeason + 1} starts now — it runs ${nextLen} days; quotas reset, the draft board is open.`, { ceremony: true });
  tc.msg("group", "Salvatore 'Sal' Romano", `Season ${endedSeason} in the books. ${top ? `${top.state.profile.name}, biggest bag — the floor sees you.` : ""} New season, new draft. Don't make me regret keeping any of you.`);
  // new season draft
  const order: number[] = [];
  const ids = ps.map((p) => p.id);
  for (let r = 0; r < 3; r++) { const round = r % 2 === 0 ? ids : [...ids].reverse(); order.push(...round); }
  w.draft = { season: endedSeason + 1, order, turnIdx: 0, picked: {} };
}

function dayRollover(tc: TickCtx, newDay: number) {
  const w = tc.world;
  const prevDay = newDay - 1;
  const prevWeekend = isWeekend(prevDay);
  // Yesterday is judged by YESTERDAY's quota: Sal's mood is re-rolled for the
  // new day further down, so capture the mood that was in force during
  // prevDay before that happens. (Judging Day 2 by Day 3's sour mood quoted
  // a $420 quota for a day whose real quota was $400.)
  const prevMoodKind = w.salMood.kind;
  // script of the day: settle yesterday's vote, open today's (#38).
  // The winner's own script index is captured into scriptLive BEFORE the
  // options re-roll — the bonus must be the script the room actually voted for.
  if (w.scriptVotes && Object.keys(w.scriptVotes).length > 0) {
    const counts = [0, 0, 0];
    for (const v of Object.values(w.scriptVotes)) if (counts[v] !== undefined) counts[v]!++;
    w.scriptWinner = counts.indexOf(Math.max(...counts));
    w.scriptLive = w.scriptOptions[w.scriptWinner] ?? -1;
  } else {
    w.scriptWinner = -1;
    w.scriptLive = -1;
  }
  w.scriptOptions = rollScriptOptions();
  w.scriptVotes = {}; w.scriptDay = newDay;
  // --- daily world setup (SP depth): weather, Sal's mood, sticky note ---
  const wroll = Math.random();
  const wth = wroll < 0.4 ? WEATHERS[0]! : wroll < 0.58 ? WEATHERS[1]! : wroll < 0.72 ? WEATHERS[2]! : wroll < 0.84 ? WEATHERS[3]! : wroll < 0.94 ? WEATHERS[4]! : WEATHERS[5]!;
  w.weather = { id: wth.id, label: wth.label, day: newDay };
  const moodRoll = Math.random();
  w.salMood = { kind: moodRoll < 0.2 ? "generous" : moodRoll < 0.35 ? "sour" : "standard", day: newDay };
  // Sal's mood lives in the emotions engine now — quotaToday reads it there
  feel(w, "sal", w.salMood.kind === "generous" ? "joy" : w.salMood.kind === "sour" ? "anger" : "calm", w.salMood.kind === "standard" ? 25 : 55, newDay, w.salMood.kind === "generous" ? "in a rare good mood" : w.salMood.kind === "sour" ? "woke up sour" : undefined);
  decayEmotions(w, newDay);
  if (w.salMood.kind === "generous") tc.msg("group", "Salvatore 'Sal' Romano", "Coffee's good, my back doesn't hurt, and yesterday wasn't a crime scene. Quota's got a little mercy in it today (−10%). Don't spend it all in one place.");
  if (w.salMood.kind === "sour") tc.msg("group", "Salvatore 'Sal' Romano", "Quota's +5% today. Why? Because I woke up like this. Take it up with the pillow.");
  w.stickyIdx = (w.stickyIdx + 1) % STICKY_NOTES.length;
  // daily challenge + Basement contracts + favors board refresh
  w.challenge = isWeekend(newDay) ? null : { ...pick(CHALLENGE_POOL), day: newDay };
  w.contracts = [0, 1, 2].map((i) => ({ id: newDay * 10 + i, ...CONTRACT_POOL[(newDay + i) % CONTRACT_POOL.length]! }));
  w.favors = [0, 1].map((i) => { const f = FAVOR_POOL[(newDay * 2 + i) % FAVOR_POOL.length]!; return { id: newDay * 10 + i, fromId: f.from, text: f.text, reward: f.reward, day: newDay, heat: f.heat, cred: f.cred, stance: f.stance }; });
  // the rival floor grows too (and faster once Sal IS the rival)
  w.rivalNetWorth += ri(700, 3600) + (w.rivalSal ? 1400 : 0);
  if (Math.random() < 0.22) tc.ev("news", `🏢 RIVAL FLOOR — ${w.rivalName} posts another strong day. Their board says ${money(w.rivalNetWorth)} and climbing. Somebody over there is eating.`, {});
  // earnings calendar: each corp prints once a season; the print moves its stock
  const sd = seasonDayOf(w, newDay);
  for (const c of Object.values(w.corps)) {
    if (c.earningsDay === sd) {
      c.earningsDay = 99;
      const stock = w.market[c.stockSym];
      const good = Math.random() < 0.5;
      if (stock) stock.drift += good ? 0.05 : -0.05;
      tc.ev("news", `📊 EARNINGS — ${EARNINGS_BLURBS[c.id] ?? "Earnings print."} ${c.stockSym} ${good ? "catches a bid" : "catches a cold"} into the print.`, {});
    }
  }
  // CI identity leak via a News correction (SP): once someone knows, print can out them
  if (!w.ciLeakDone && w.informantKnownBy.length > 0 && Math.random() < 0.15) {
    w.ciLeakDone = true; w.informantFed = false;
    const ids = tc.players.map((p) => p.id);
    w.informantKnownBy = [...new Set([...w.informantKnownBy, ...ids])];
    tc.ev("news", `📰 CORRECTION — the Gazette corrects yesterday's floor story: the 'cooperating employee' it described is identifiable from its own reporting. The whole floor now knows who talks. The CI's value to the task force just cratered.`, {});
  }
  // office flavor
  if (!isWeekend(newDay) && Math.random() < 0.25) tc.msg("group", "Salvatore 'Sal' Romano", pick(OFFICE_EVENTS));
  // federal fatigue (#feds): a quiet day defunds the task force a little
  w.quietDays = w.fedPressure <= 30 ? w.quietDays + 1 : 0;
  if (w.quietDays >= 2) { w.fedPressure = clamp(w.fedPressure - 6, 0, 100); }
  // federal fatigue (SP): an underfunded operation gets a greener replacement agent
  if (w.quietDays === 4) {
    const prev = w.agentName;
    w.agentName = pick(["Special Agent Tom Okafor (no relation to the banker)", "Special Agent Priya Nair-Whitfield", "Special Agent Cole Brandt"]);
    tc.ev("news", `🏛️ TASK FORCE SHAKE-UP — ${prev}'s operation lost its funding line after weeks of quiet. ${w.agentName} inherits the board, the budget crumbs, and something to prove. Greener is not safer. Greener is hungrier.`, {});
  }
  w.fedPressure = clamp(w.fedPressure - 1.5, 0, 100);
  for (const c of Object.values(w.corps)) if (c.hardenedDays > 0) c.hardenedDays--;
  // table goal (#39): the per-season goal is created by seasonEnd for the
  // incoming season (and by the host's start for Season 1) — creating it
  // here, on the boundary rollover, put it in front of seasonEnd's reset,
  // which wiped it in the same call. Only the completion check lives here.
  if (w.tableGoal && !w.tableGoal.done && w.tableGoal.progress >= w.tableGoal.target) {
    w.tableGoal.done = true; w.fedPressure = clamp(w.fedPressure - 20, 0, 100);
    tc.ev("news", `🎯 TABLE GOAL HIT — the room banked ${money(w.tableGoal.progress)}. The task force mysteriously loses its overtime budget. Shared federal pressure drops.`, { tableGoal: true });
  }
  // holiday table event (#57)
  const hol = holidayFor(dateKey(newDay));
  if (hol && w.holidayDay !== newDay) {
    w.holidayDay = newDay;
    tc.ev("news", `🎉 ${hol} — Sal's throwing a floor party after shift. Gift a coworker or a partner today; the room remembers who showed up generous.`, { holiday: hol });
    tc.msg("group", "Salvatore 'Sal' Romano", `${hol}, people. Party after shift, my treat — which means YOUR treat, I'm taking it out of the break fund. Show up.`);
  }
  // auction of the day (#44): the Whale, weekdays
  w.auction = null;
  if (!isWeekend(newDay) && Math.random() < 0.55) {
    w.auction = { personaKey: "whale", label: "The Whale — private desk lead", bids: {}, endsAtMin: w.clockMin + 150 };
    tc.ev("system", `🐋 LEAD AUCTION — a private-desk whale lead is on the block in Leads. Bidding closes mid-morning.`, {});
  }
  for (const tp of tc.players) {
    const p = tp.state;
    // jail release / fugitive drift
    if (p.status === "jailed" && newDay >= p.jailReleaseDay) {
      p.status = "free"; p.fedCase = Math.max(10, p.fedCase - 40);
      tc.ev("news", `🚪 RELEASED — ${p.profile.name} walks out into the sunlight, lighter by everything the court kept.`, {}, tp.id);
      tc.msg(`sys:${tp.id}`, "Parole Desk", "You're out. Your record stays. Lay low or don't — but the case board remembers.");
      // SP: jail leaves you Rico — the prison-legacy contact with Basement rates
      if (!p.ricoUnlocked) {
        p.ricoUnlocked = true;
        tc.msg(`sys:${tp.id}`, "Rico", "Heard you did your time quiet. Rico, from C-block. I move things the Basement pretends not to stock — and for people who've been inside, my prices remember it. Basement buyback's $300 for you now. Stay free.");
      }
    }
    // SP lifeline teeth: cousin's loan comes due at rollover
    if ((p.stance["cousinOwed"] ?? 0) > 0 && newDay >= (p.stance["cousinDue"] ?? 0)) {
      const owed = p.stance["cousinOwed"]!;
      if (p.balance >= owed) {
        p.balance -= owed; p.stance["cousinOwed"] = 0;
        tc.msg(`mom:${tp.id}`, "Mom", "Your cousin got his money back. He didn't even have to ask me twice. That's how family stays family, baby.");
      } else {
        p.heat = clamp(p.heat + 4, 0, 100);
        tc.msg(`mom:${tp.id}`, "Mom", "Your cousin called ME about his $300. Me. The whole street knows by Friday, and so does every ear on that floor of yours. Pay him.");
        p.stance["cousinDue"] = newDay + 2; // two more days of grace, loudly counted
      }
    }
    if (p.status === "fugitive") {
      const catchChance = p.hostedBy ? 0.10 : 0.18;
      if (Math.random() < catchChance) {
        p.status = "jailed"; p.captures++;
        p.jailReleaseDay = newDay + ri(4, 7);
        tc.ev("news", `🚨 FUGITIVE CAUGHT — ${p.profile.name} was picked up after days on the run. The fleeing enhancement adds time.`, {}, tp.id);
      } else {
        tc.msg(`sys:${tp.id}`, "Burner Phone", "Still breathing free air. Every day out here costs money and luck.");
        p.balance = Math.max(0, p.balance - 40);
      }
    }
    // --- morning recap (SP): yesterday, on the floor ---
    const movers = Object.values(w.market).filter((a) => a.open > 0).map((a) => ({ sym: a.sym, chg: (a.price - a.open) / a.open })).sort((x, y) => Math.abs(y.chg) - Math.abs(x.chg))[0];
    p.lastRecap = { earned: Math.round(p.todayEarned), calls: p.todayCalls, heatDelta: Math.round(p.heat), marketMove: movers ? `${movers.sym} ${movers.chg >= 0 ? "+" : ""}${(movers.chg * 100).toFixed(1)}%` : "flat", day: prevDay };
    // --- bills (SP): food & transport daily; rent + phone every Sunday night ---
    if (p.status === "free" || p.status === "fugitive") {
      p.balance -= 25;
      if (dateOf(prevDay).getDay() === 0) {
        p.balance -= 735;
        tc.msg(`sys:${tp.id}`, "Landlord & Phone Co.", "Sunday night: rent $650 + phone $85 came out, plus the usual $25 food & transport. The calls are the only way up.");
      }
    }
    // --- bank day-start perks (SP): SoFi trickle; Chime Day-1 cushion + idle clawback ---
    const bank = bankById(p.profile.bankId);
    if (bank.daily && p.status === "free") p.balance += bank.daily;
    const seasonNow = seasonOf(w, newDay);
    if (p.profile.bankId === "chime" && seasonDayOf(w, newDay) === 1 && p.chimeCushionSeason !== seasonNow) {
      p.chimeCushionSeason = seasonNow; p.balance += 25;
      tc.msg(`sys:${tp.id}`, "Chime", "+$25 cushion landed — Day 1, no questions asked. (Idle days get it clawed back. Chime giveth.)");
    } else if (p.profile.bankId === "chime" && p.chimeCushionSeason === seasonNow && p.todayEarned === 0 && p.stance[`claw:${seasonNow}`] !== 1 && prevDay > 1) {
      p.stance[`claw:${seasonNow}`] = 1; p.balance -= 25;
      tc.msg(`sys:${tp.id}`, "Chime", "−$25. The Day-1 cushion was for workers. An idle day just got audited by a bank app. Somewhere, a rumor about it is already walking the floor.");
    }
    // --- offshore: Panama pipes land; weekly yield on parked money ---
    for (const pend of [...p.pendingOffshore]) {
      if (pend.landDay <= newDay) {
        const jk = pend.jur as keyof PlayerState["offshore"];
        p.offshore[jk] += pend.amount;
        p.pendingOffshore = p.pendingOffshore.filter((x) => x !== pend);
        tc.msg(`sys:${tp.id}`, "Offshore Desk", `${money(pend.amount)} landed in ${({ panama: "Panama", caymans: "the Caymans", dubai: "Dubai" } as Record<string, string>)[pend.jur] ?? pend.jur}. Slow paper, safe paper.`);
      }
    }
    if (newDay % 7 === 0) {
      const tot = p.offshore.caymans + p.offshore.panama + p.offshore.dubai + (p.offshore.okafor ?? 0);
      if (tot > 0) {
        const y = Math.round(tot * 0.015);
        const big = (["caymans", "panama", "dubai", "okafor"] as const).slice().sort((a, b) => (p.offshore[b] ?? 0) - (p.offshore[a] ?? 0))[0]!;
        p.offshore[big] = (p.offshore[big] ?? 0) + y;
        tc.msg(`sys:${tp.id}`, "Offshore Desk", `Weekly yield posted: +${money(y)} (1.5% on parked money). It isn't much. It's also free, which nothing else here is.`);
      }
    }
    // --- pending difficulty takes effect with the new day (locked mid-day, SP) ---
    if (p.pendingDifficulty) { p.difficulty = p.pendingDifficulty; p.pendingDifficulty = null; }
    // --- legacy perks banked by older builds cash in on Day 1 (new perks
    // cash inside seasonEnd, at the same rollover moment) ---
    if (seasonDayOf(w, newDay) === 1 && p.legacyPerks.length > 0 && seasonNow > 1) cashLegacyPerks(tc, tp);
    // --- Vex settlement: yesterday's analyst tip, graded ---
    if (p.vex.pendingSym && p.vex.pendingDay < newDay) {
      const a = w.market[p.vex.pendingSym];
      if (a && p.vex.pendingPrice > 0) {
        const moved = a.price - p.vex.pendingPrice;
        const hit = (p.vex.pendingDir > 0 && moved > 0) || (p.vex.pendingDir < 0 && moved < 0);
        p.vex.called++;
        if (hit) p.vex.right++;
        tc.msg(`sys:${tp.id}`, "Vex (Analyst)", hit ? `Called it. ${p.vex.pendingSym} moved my way. Track record: ${p.vex.right}/${p.vex.called}. I keep receipts so you don't have to trust me.` : `Missed on ${p.vex.pendingSym}. Track record: ${p.vex.right}/${p.vex.called}. Even the oracle has off days. Price them accordingly.`);
      }
      p.vex.pendingSym = "";
    }
    // --- subpoena roll + poach roll + desk-neighbor static ---
    if (p.status === "free" && p.fedCase >= 70 && p.subpoenaDay === 0 && Math.random() < 0.25) {
      p.subpoenaDay = newDay;
      tc.msg(`sys:${tp.id}`, "Process Server", "A man with a envelope and no sense of humor left a SUBPOENA with the front desk. Grand jury. Answer it from Stats: comply, or send your lawyer to challenge it.");
    }
    if (p.status === "free" && p.crew.length > 0 && !p.poach && Math.random() < 0.18) {
      const member = pick(p.crew);
      p.poach = { coworkerId: member.coworkerId, offer: member.wage * 12, day: newDay };
      tc.msg(`sys:${tp.id}`, "Crew Group Chat", `${coworkerName(member.coworkerId)}: "so… Ninth Street offered me ${money(p.poach.offer)} to jump. i haven't said yes. i'm telling you first because that's what this is." (Counter-offer or let them walk — Floor screen.)`);
    }
    // A subpoena ignored for two days stops being ignorable.
    if (p.subpoenaDay > 0 && newDay > p.subpoenaDay + 2) {
      p.subpoenaDay = 0; p.fedCase = clamp(p.fedCase + 8, 0, 130);
      tc.msg(`sys:${tp.id}`, "Process Server", "The subpoena you ignored just became a contempt notation. Federal case +8. Paperwork always collects.");
    }
    // A lobby candidate left waiting two days goes home.
    if (p.openHouse && p.stance["openHouseDay"] && newDay > p.stance["openHouseDay"] + 2) {
      tc.msg(`sys:${tp.id}`, "Crew Group Chat", `${p.openHouse.name} waited in the lobby for two days and left. Candidates are people, apparently.`);
      p.openHouse = null;
    }
    // A poach offer left hanging expires; the crew member stays, this time.
    if (p.poach && newDay > p.poach.day + 2) {
      tc.msg(`sys:${tp.id}`, "Crew Group Chat", `${coworkerName(p.poach.coworkerId)}: "ninth street's offer expired. guess i'm still here. don't make it weird."`);
      p.poach = null;
    }
    if (p.status === "free" && Math.random() < 0.3) {
      const lines = [
        "Your desk neighbor leaves a coffee on your desk. No note. The floor provides.",
        "Your desk neighbor whispers: \"Voss asked about the phones again. I said we sell insurance.\" Heat, shared, is heat halved.",
        "Your desk neighbor is crying quietly at a spreadsheet. You slide the tissues over. Nothing is said. Everything is understood.",
      ];
      tc.msg(`sys:${tp.id}`, "Desk Neighbor", pick(lines));
      p.stress = clamp(p.stress - 2, 0, 100);
    }
    // --- Friday report card (SP): Sal grades the week ---
    if (dateOf(prevDay).getDay() === 5 && p.status === "free") {
      const q = quotaWithMood(p.tier, prevMoodKind);
      const earnGrade = p.todayEarned >= q * 1.4 ? "A" : p.todayEarned >= q ? "B" : p.todayEarned >= q * 0.5 ? "C" : "D";
      const heatGrade = p.heat < 25 ? "A" : p.heat < 50 ? "B" : p.heat < 75 ? "C" : "F";
      const stances = Object.entries(p.stance).filter(([k]) => k.startsWith("p:") || !k.includes(":")).map(([, v]) => v as number);
      const polGrade = stances.length && stances.reduce((a, b) => a + b, 0) / stances.length >= 10 ? "A" : stances.length && stances.reduce((a, b) => a + b, 0) / stances.length >= 0 ? "B" : "C";
      tc.msg(`sys:${tp.id}`, "Salvatore 'Sal' Romano", `📋 FRIDAY REPORT CARD — Earnings: ${earnGrade}. Heat discipline: ${heatGrade}. Politics: ${polGrade}. ${earnGrade === "A" ? "Frame it." : earnGrade === "D" ? "We talk Monday." : "The floor sees the whole card, not just the top line."}`);
    }
    // rest choice from last night (SP stress & sleep)
    if (p.restChoice === "sleep") { p.stress = clamp(p.stress - 18, 0, 100); }
    if (p.restChoice === "oil") { p.stress = clamp(p.stress + 8, 0, 100); }
    p.restChoice = "";
    p.challengeProgress = 0;
    // quota law (weekdays, free players still on Sal's floor). Yesterday is
    // judged against yesterday's quota (prevMoodKind), and every outcome
    // posts — a met day, a strike, or the one free pass — so the strike
    // count on the Notices board always adds up in the open.
    if (!prevWeekend && p.status === "free" && !p.center.independent && p.lastDayProcessed < prevDay + 1) {
      const q = quotaWithMood(p.tier, prevMoodKind);
      if (p.todayEarned >= q) {
        p.daysMet++;
        if (p.daysMet % 2 === 0 && p.tier < 100) { p.tier++; tc.msg(`sys:${tp.id}`, "Salvatore 'Sal' Romano", `Tier ${p.tier} now. Quota's ${money(quotaToday(w, p.tier))} — and before you cry, payouts just went up 15% again. That's the law of this floor.`); }
      } else if (p.todayEarned > 0 || prevDay >= 2) {
        p.strikes++; p.cred = clamp(p.cred - 5, 0, 100);
        tc.msg(`sys:${tp.id}`, "Salvatore 'Sal' Romano", `Day ${prevDay} (${dateLabel(prevDay)}): quota was ${money(q)}, you brought ${money(p.todayEarned)}. Strike ${p.strikes} this season — cred −5, now ${Math.round(p.cred)}. Strikes cost cred only: there's no strike limit and I don't fire operators over them, and the count resets each season. The floor notices, ${p.profile.name.split(" ")[0]}.`);
      } else {
        // The one free pass: a scoreless Day 1 is forgiven — Sal doesn't
        // strike a first day you never got going. It posts like everything
        // else, so a quiet Day 1 never reads as a missing Strike 1 later.
        tc.msg(`sys:${tp.id}`, "Salvatore 'Sal' Romano", `Day ${prevDay} (${dateLabel(prevDay)}): quota was ${money(q)}, you brought nothing — no strike. Sal doesn't strike a first day you never got going; that's the one free pass. From Day 2 on, a missed quota is a strike.`);
      }
    }
    // center daily P&L
    if (p.center.stage > 0) {
      let income = p.center.stage * 260 + p.center.pieces.length * 90 + p.center.staff.length * 140;
      // Staff wages are the wages on the crew cards, not a flat invented
      // number: a $160/day hire staffing a desk that earns $140 loses money.
      const wages = p.center.staff.reduce((sum, cid) => sum + (p.crew.find((c) => c.coworkerId === cid)?.wage ?? 110), 0);
      const costs = p.center.stage * 150 + wages;
      // department specialization (SP): 3+ staff in one vertical = that dept hums
      const vertCounts: Record<string, number> = {};
      for (const cid of p.center.staff) { const v = p.staffVerticals[cid]; if (v) vertCounts[v] = (vertCounts[v] ?? 0) + 1; }
      if (Object.values(vertCounts).some((n) => n >= 3)) income = Math.round(income * 1.15);
      const net = Math.round((income - costs) * rnd(0.8, 1.2));
      p.balance += net;
      if (net !== 0) tc.msg(`sys:${tp.id}`, "Empire Ledger", `${p.center.name || "Your center"}: ${net >= 0 ? "+" : ""}${money(net)} today after rent and wages.`);
      p.fedCase = clamp(p.fedCase + p.center.stage * 0.7, 0, 130);
    }
    // insurance premiums (#43)
    if (p.hasInsurance && tc.world.insuranceMembers.includes(tp.id)) {
      if (p.balance >= 60) { p.balance -= 60; tc.world.insurancePool += 60; }
      else {
        // An unpaid premium lapses the policy — coverage is not free
        // because the balance happened to be short at rollover.
        p.hasInsurance = false;
        tc.world.insuranceMembers = tc.world.insuranceMembers.filter((id) => id !== tp.id);
        tc.msg(`sys:${tp.id}`, "Mutual Pool", "Your $60 premium bounced, so the policy lapsed. The pool covers members who pay into it. Rejoin from the Floor when the balance can carry it.");
      }
    }
    // SoFi-style drip handled by bank perk at action time; loans due
    for (const loan of [...p.loans]) {
      if (loan.dir === "owe" && newDay > loan.dueDay) {
        p.cred = clamp(p.cred - 8, 0, 100);
        tc.msg(`sys:${tp.id}`, "Collections", `You defaulted on ${money(loan.amount)} owed to ${loan.otherName}. Your cred on this floor took the hit.`);
        p.loans = p.loans.filter((l) => l.id !== loan.id);
        const lender = tc.players.find((x) => x.id === loan.otherId);
        if (lender) {
          lender.state.loans = lender.state.loans.filter((l) => l.id !== loan.id);
          tc.msg(`sys:${lender.id}`, "Collections", `${p.profile.name} defaulted on the ${money(loan.amount)} they owed you. The paper is worthless; the receipt is forever.`);
        }
      }
    }
    if (p.graceDays > 0) p.graceDays--;
    // line sweep days (#47): every 3rd day the floor checks lines; skipping risks a monitored line
    if (prevDay % 3 === 0 && p.status === "free" && !p.stance[`swept:${prevDay}`]) {
      if (Math.random() < 0.5) {
        p.fedCase = clamp(p.fedCase + 4, 0, 130);
        tc.msg(`sys:${tp.id}`, "Floor Tech", "You skipped yesterday's line sweep. Your line crackled all night — assume it was monitored. Federal case +4.");
      }
    }
    // heat buddies (#55): a clean day paired with your buddy bleeds heat off both
    const buddyId = p.stance["heatbuddy"];
    if (buddyId && p.todayReports === 0) p.heat = clamp(p.heat - 3, 0, 100);
    // emotional contagion: a record day lifts the floor — and curdles a little envy
    if (p.todayEarned >= 1500) {
      for (const c of COWORKERS) {
        feel(w, c.id, Math.random() < 0.3 ? "envy" : "joy", 45, newDay, Math.random() < 0.3 ? `watching ${p.profile.name} count a record day` : `lifted by ${p.profile.name}'s record day`);
      }
    }
    p.todayEarned = 0; p.todayCalls = 0; p.todayReports = 0;
    p.whisperLeft = 2;
    p.lastDayProcessed = newDay;
    p.stats.daysPlayed++;
    genQueue(tc.world, p, tp.id, newDay);
  }
  for (const st of Object.values(w.coworkers)) st.todayEarned = 0;
  // the floor's journalist (#56): some mornings she picks a target
  if (!isWeekend(newDay) && Math.random() < 0.3) {
    const free = tc.players.filter((p) => p.state.status === "free");
    if (free.length > 0) {
      const target = pick(free);
      target.state.queue.unshift({ id: `jr${newDay}-${target.id}`, personaKey: "journalist", name: "Unknown Number", hint: "A woman asking questions. Careful — the exposé meter is real.", kind: "Journalist", inbound: true, expiresDay: newDay + 1 });
      tc.msg(`sys:${target.id}`, "Unknown Number", "Voicemail: 'This is June Park, the Gazette. I'm writing about the call floor. Call me back — or don't. Both say something.'");
    }
  }
  // player-coin dividends + the whale (SP): established coins pay holders out
  // of the real pool, capped $2,500/day per coin; big prints wake the whale.
  for (const a of Object.values(w.market)) {
    if (a.kind === "coin" && !a.dead && a.ownerId !== undefined) {
      const owner = tc.players.find((p) => p.id === a.ownerId);
      if ((a.pool ?? 0) > 5000) {
        const totalDiv = Math.min(2500, Math.round((a.pool ?? 0) * 0.02));
        const holders = tc.players.filter((p) => (p.state.portfolio[a.sym]?.qty ?? 0) > 0);
        const totalQty = holders.reduce((s, p) => s + (p.state.portfolio[a.sym]?.qty ?? 0), 0);
        if (totalQty > 0 && totalDiv > 0) {
          a.pool = (a.pool ?? 0) - totalDiv;
          for (const h of holders) {
            const share = Math.floor(totalDiv * ((h.state.portfolio[a.sym]?.qty ?? 0) / totalQty));
            if (share > 0) { h.state.balance += share; tc.msg(`sys:${h.id}`, "Coin Desk", `💰 ${a.sym} dividend: +${money(share)} from the pool. Established coins pay rent while you sleep.`); }
          }
        }
      }
      if (owner && a.open > 0) {
        const chg = (a.price - a.open) / a.open;
        if (Math.abs(chg) >= 0.12) tc.msg(`sys:${owner.id}`, "The Whale", `${a.sym} printed ${chg >= 0 ? "+" : ""}${(chg * 100).toFixed(1)}% today. My position has opinions now. Keep the story straight and we both eat.`);
        else if (chg > 0.04 && Math.random() < 0.4) { const add = ri(80, 280); a.pool = (a.pool ?? 0) + add; tc.msg(`sys:${owner.id}`, "The Whale", `Quietly added ${money(add)} of liquidity to ${a.sym}. Don't make me regret being early.`); }
      }
    }
    // New day, new open — the open is YESTERDAY'S CLOSE, and the overnight
    // move lands BEFORE the first tick, so the day-change % the Markets list
    // prints is real from 9:00 AM: crypto trades all night (3–6 hourly steps
    // of drift while the floor slept — it gaps while you sleep, per the
    // Markets header), and stocks gap at the Monday open off the weekend's
    // accumulated drift. (Before this, open reset to the live price at
    // rollover and every asset in town read +0.0% until the 10 AM tick.)
    const prevClose = a.price;
    if (!a.dead) {
      if (a.kind === "stock") {
        if (prevWeekend) {
          const gap = a.drift + (Math.random() - 0.5) * 2 * a.vol * 1.5;
          a.price = Math.max(0.01, a.price * (1 + gap));
          a.drift *= 0.5;
        }
      } else {
        const steps = ri(3, 6);
        for (let s = 0; s < steps; s++) {
          let ch = (Math.random() - 0.5) * 2 * a.vol + a.drift;
          if (a.kind === "coin" && a.hype !== undefined) ch += (a.hype - 40) / 40 * 0.02;
          a.price = Math.max(0.01, a.price * (1 + ch));
        }
        a.drift *= 0.7;
      }
      // the ±38% daily band is measured off the open, and the gap counts toward it
      a.price = clamp(a.price, prevClose * 0.62, prevClose * 1.38);
      if (a.price !== prevClose) { a.history.push(a.price); if (a.history.length > 48) a.history.shift(); }
    }
    a.open = prevClose;
    a.high = Math.max(a.open, a.price); a.low = Math.min(a.open, a.price);
  }
  // syndicate P&L
  if (w.syndicate && w.syndicate.owners.length > 0) {
    const net = Math.round((w.syndicate.stage * 300 + w.syndicate.pieces.length * 100 - w.syndicate.stage * 170) * rnd(0.85, 1.15));
    w.syndicate.balance += net;
  }
  // season rollover: the anchor formulas project the incoming season on
  // the boundary day itself, so a changed season number here means the day
  // just rolled into is Day 1 of a new season — seasonEnd flips the anchor.
  const prevSeason = seasonOf(w, prevDay);
  const newSeason = seasonOf(w, newDay);
  if (newSeason !== prevSeason) seasonEnd(tc, prevSeason);
}

export function tick(tc: TickCtx) {
  const w = tc.world;
  if (tc.phase !== "live") { w.lastTickMs = Date.now(); return; }
  // A verb can advance the clock across midnight (a call that ends at
  // 9:08 PM game time). The day boundary it crossed still owes its
  // rollover — scriptDay is the marker of the last rollover that ran,
  // so any day the clock is in beyond it gets processed first, in order.
  let guardPending = 0;
  while (w.scriptDay > 0 && w.scriptDay < dayIndexOf(w.clockMin) && guardPending++ < 40) {
    dayRollover(tc, w.scriptDay + 1);
  }
  // A call left open for three game hours is a dead line, not a hostage
  // situation for the shared persona pool.
  for (const tp of tc.players) {
    const call = tp.state.activeCall;
    if (call && w.clockMin - call.startedMin > 180) {
      tp.state.activeCall = null;
      const pool = w.pool[call.personaKey];
      if (pool && pool.busyBy === tp.id) { pool.busyBy = null; pool.cooldownUntil = Math.max(pool.cooldownUntil, w.clockMin + 60); }
      tc.msg(`sys:${tp.id}`, "Burner Phone", `The line to ${call.name} went dead hours ago. The number cools off; so do you.`);
    }
  }
  const now = Date.now();
  const elapsedSec = (now - w.lastTickMs) / 1000;
  if (elapsedSec <= 0) return;
  const pace = tc.pace || 1;
  let advance = Math.min(elapsedSec * pace, DAY_MIN * 3); // cap catch-up at 3 game days
  w.lastTickMs = now;
  let guard = 0;
  while (advance > 0 && guard++ < 500) {
    const cur = w.clockMin;
    const nextHour = (Math.floor(cur / 60) + 1) * 60;
    const nextDay = (Math.floor(cur / DAY_MIN) + 1) * DAY_MIN;
    const stepTo = Math.min(cur + advance, nextHour, nextDay);
    advance -= stepTo - cur;
    w.clockMin = stepTo;
    if (stepTo === nextDay && nextDay > 0) {
      dayRollover(tc, dayIndexOf(stepTo));
    } else if (stepTo === nextHour) {
      marketTick(tc); coworkerTick(tc);
    }
    // auction close
    if (w.auction && w.clockMin >= w.auction.endsAtMin) {
      const bids = Object.entries(w.auction.bids).sort((a, b) => b[1] - a[1]);
      const win = bids[0];
      if (win) {
        const winner = tc.players.find((p) => p.id === Number(win[0]));
        if (winner) {
          const persona = PERSONA_MAP[w.auction.personaKey]!;
          winner.state.queue.unshift({ id: `auc${newDay()}`, personaKey: w.auction.personaKey, name: persona.name, hint: persona.hint, kind: persona.vertical, premium: true, expiresDay: newDay() + 2 });
          tc.ev("system", `🐋 AUCTION CLOSED — ${winner.state.profile.name} won the Whale lead for ${money(win[1])}.`, {}, winner.id);
        }
      }
      w.auction = null;
    }
    // raid resolution window (#14): shreds counted during the warning day
    if (w.raid && w.raid.active && dayIndexOf(w.clockMin) > w.raid.day && !w.raid.resolved) {
      w.raid.resolved = true; w.raid.active = false;
      const shreds = Object.entries(w.raid.shreds).sort((a, b) => b[1] - a[1]);
      const top = shreds[0];
      if (top) {
        const tp = tc.players.find((p) => p.id === Number(top[0]));
        if (tp) { tp.state.balance += 300; if (!tp.state.titles.includes("Fastest Shredder")) tp.state.titles.push("Fastest Shredder"); tc.ev("news", `🗑️ RAID NIGHT — the syndicate center got hit. ${tp.state.profile.name} shredded fastest and saved the worst of it (+$300 salvage). The rest is evidence now.`, {}, tp.id); }
      }
      w.fedPressure = clamp(w.fedPressure - 15, 0, 100);
    }
  }
  function newDay() { return dayIndexOf(w.clockMin); }
}

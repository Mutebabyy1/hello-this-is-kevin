import { memo, useCallback, useMemo, useState } from "react";
import { ActBtn, Card, Meter, SearchBox, SectionTitle, ShowMore, SubNav, fmt, plural, useGame, useSubView } from "../ui";
import { CENTER_PIECES, CENTER_STAGE_COSTS, RINGTONES, SKILL_DEFS, UPGRADE_DEFS, UTIL_APPS } from "../../../server/src/defs";

const WIRE_REACTIONS = ["🔥", "👀", "💰", "🐀", "😂"];

// One wire story, memoized on VALUES: News was the first surface where the
// iOS double-print ghost was witnessed, and its cards are tall text tiles —
// exactly what must never repaint mid-flick. An unchanged story skips
// render entirely on the 2.5s poll; the tile is paint-contained.
const NewsCard = memo(function NewsCard(props: {
  id: number; label: string; text: string; reactionsKey: string;
  showReactions: boolean; onToggle: (id: number) => void; onReact: (id: number, emoji: string) => void;
}) {
  const reactions = useMemo(() => {
    try { return JSON.parse(props.reactionsKey) as Record<string, string[]>; } catch { return {} as Record<string, string[]>; }
  }, [props.reactionsKey]);
  return (
    <div className="tile rounded-2xl p-3" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <button type="button" className="block w-full text-left" onClick={() => props.onToggle(props.id)} aria-label="Story. Tap for reactions">
        <span className="block font-mono text-[11px]" style={{ color: "var(--dim)" }}>{props.label}</span>
        <span className="text-sm">{props.text}</span>
        {Object.keys(reactions).length > 0 && (
          <span className="mt-1 block text-xs">{Object.entries(reactions).map(([e, names]) => `${e} ${names.length}`).join("  ")}</span>
        )}
      </button>
      {props.showReactions && (
        <div className="mt-2 flex gap-1">
          {WIRE_REACTIONS.map((e) => (
            <button key={e} type="button" aria-label={`React ${e} to story`} className="rounded-full px-2 py-1 text-base" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }} onClick={() => props.onReact(props.id, e)}>{e}</button>
          ))}
        </div>
      )}
    </div>
  );
});

export function NewsApp() {
  const { snap, reactEvent } = useGame();
  const [view, setView] = useSubView("news", "wire", ["wire", "wanted", "plans"] as const);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [cap, setCap] = useState(10);
  const [reactFor, setReactFor] = useState<number | null>(null);
  const toggleReact = useCallback((id: number) => setReactFor((prev) => (prev === id ? null : id)), []);
  const doReact = useCallback((id: number, emoji: string) => { void reactEvent(id, emoji); setReactFor(null); }, [reactEvent]);
  const town = snap.me.state.profile.hometown;
  const needle = query.trim().toLowerCase();
  const items = snap.news.filter((n) => {
    if (needle && !n.text.toLowerCase().includes(needle)) return false;
    if (filter === "captures") return n.text.includes("CAPTURED") || n.text.includes("PLEA") || n.text.includes("RAID") || n.text.includes("FUGITIVE") || n.text.includes("BAILED") || n.text.includes("RELEASED") || n.text.includes("APPEAL");
    if (filter === "markets") return n.text.includes("COIN") || n.text.includes("RUG") || n.text.includes("BREACH") || n.text.includes("stock");
    if (filter === "room") return n.kind === "system";
    return true;
  });
  return (
    <div>
      <SubNav label="News sections" value={view} onChange={setView}
        options={[
          { id: "wire", label: "📰 The wire", badge: snap.news.length },
          { id: "wanted", label: "🚨 Most Wanted" },
          { id: "plans", label: "📌 Plans Board", badge: snap.world.plans.length },
        ]} />
      {view === "wanted" && (<>
      <Card>
        <p className="text-sm font-semibold">📰 The {town.split(",")[0]} Gazette — World Wire · Crime Watch · Case Board</p>
        <div className="mt-2 space-y-2">
          <Meter label="Shared task-force pressure" value={snap.world.fedPressure} color="var(--red)" />
          <Meter label="Floor reputation" value={snap.world.floorRep} color="var(--amber)" />
          <Meter label="Exposé meter (June Park)" value={snap.world.journalist} color="#a855f7" />
        </div>
        <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>One wire for all four operators: your rug pull is their breaking news, their capture is your case bleed — every persona in town gets warier after a capture prints.</p>
        <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>The federal file is run by <b style={{ color: "var(--text)" }}>{snap.world.agentName}</b> — Operation Dead Air. Agents rotate when the case goes quiet too long; a greener agent is not a safer one.</p>
      </Card>
      <SectionTitle>🚨 Most Wanted — this room</SectionTitle>
      <Card>
        <ol className="space-y-1">
          {[...snap.players].sort((a, b) => b.fedCase - a.fedCase).map((p, i) => (
            <li key={p.id} className="flex items-baseline justify-between text-sm">
              <span>{i + 1}. {p.name} {p.id === snap.me.id && <span style={{ color: "var(--accent)" }}>(you)</span>} <span className="text-[11px]" style={{ color: "var(--dim)" }}>{p.status}</span></span>
              <span className="font-mono" style={{ color: p.fedCase >= 70 ? "var(--red)" : "var(--text)" }}>case {p.fedCase}</span>
            </li>
          ))}
        </ol>
        <p className="mt-1 text-[11px]" style={{ color: "var(--dim)" }}>The poster in the post office is just this list with worse lighting.</p>
      </Card>
      </>)}
      {view === "wire" && (<>
      <SearchBox label="Search the news wire" value={query}
        onChange={(v) => { setQuery(v); setCap(10); }} placeholder="Search the wire…" />
      <div className="flex flex-wrap gap-2">
        {([["all", "All wires"], ["captures", "Crime Watch"], ["markets", "Markets"], ["room", "Room system"]] as [string, string][]).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={filter === k} className="rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: filter === k ? "var(--accent-dim)" : "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} onClick={() => { setFilter(k); setCap(10); }}>{label}</button>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {items.slice(0, cap).map((n) => (
          <NewsCard key={n.id} id={n.id} label={n.label} text={n.text}
            reactionsKey={JSON.stringify(n.data.reactions ?? {})} showReactions={reactFor === n.id}
            onToggle={toggleReact} onReact={doReact} />
        ))}
        {items.length === 0 && (
          <p className="text-sm" style={{ color: "var(--dim)" }}>
            {needle ? `Nothing on the wire matches "${query.trim()}".` : "Quiet wire. Somebody go do something newsworthy."}
          </p>
        )}
      </div>
      <ShowMore shown={Math.min(cap, items.length)} total={items.length} noun="stories"
        onMore={() => setCap((n) => n + 10)} />
      </>)}
      {view === "plans" && (<>
      <SectionTitle>Plans Board — the room's schemes</SectionTitle>
      <PlansBoard />
      </>)}
    </div>
  );
}

export function PlansBoard() {
  const { snap, act } = useGame();
  const [text, setText] = useState("");
  const [cap, setCap] = useState(10);
  return (
    <Card>
      {snap.world.plans.length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>No schemes pinned yet. "Friday: we hit NorthStar" goes here.</p>}
      <ul className="space-y-1.5">
        {snap.world.plans.slice(0, cap).map((p) => (
          <li key={p.id} className="flex items-start justify-between gap-2 text-sm">
            <span>📌 {p.text} <span style={{ color: "var(--dim)" }}>— {p.author}, Day {p.day}</span></span>
            <button type="button" aria-label="Remove plan" style={{ color: "var(--red)" }} onClick={() => void act("planDelete", { id: p.id })}>✕</button>
          </li>
        ))}
      </ul>
      <ShowMore shown={Math.min(cap, snap.world.plans.length)} total={snap.world.plans.length} noun="plans"
        onMore={() => setCap((n) => n + 10)} />
      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { void act("planAdd", { text }); setText(""); } }}>
        <input aria-label="New plan" className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Pin a scheme for the room…" maxLength={200} />
        <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Pin</button>
      </form>
    </Card>
  );
}

function stanceLabel(v: number) { return v >= 15 ? { t: "TEAMED UP", c: "var(--accent)" } : v <= -15 ? { t: "HOSTILE", c: "var(--red)" } : { t: "NEUTRAL", c: "var(--dim)" }; }

// Repeated Floor/Basement rows, memoized on VALUES and paint-contained — the
// Markets treatment. The 2.5s poll hands back a fresh snapshot every time;
// rows that re-render on every poll repaint mid-flick and double-print on
// iOS (witnessed on the Favors Board, the draft grid, and Basement contract
// rows). Unchanged rows now skip render entirely; a changed row repaints
// only its own tile.
const BoardRow = memo(function BoardRow(props: { rank: number; name: string; tag: string; today: number; me: boolean }) {
  return (
    <li className="flex items-baseline justify-between text-sm" style={{ color: props.me ? "var(--accent)" : "var(--text)", contain: "layout paint" }}>
      <span>{props.rank}. {props.name} <span className="text-[11px]" style={{ color: "var(--dim)" }}>{props.tag}</span></span>
      <span className="font-mono">{fmt(props.today)}</span>
    </li>
  );
});
const FavorRow = memo(function FavorRow(props: { id: number; text: string; fromName: string; reward: string }) {
  return (
    <div className="flex items-start justify-between gap-2" style={{ contain: "layout paint" }}>
      <p className="text-sm">"{props.text}" <span style={{ color: "var(--dim)" }}>— {props.fromName} · {props.reward}</span></p>
      <ActBtn kind="favorDo" args={{ id: props.id }} color="var(--surface2)">Do it</ActBtn>
    </div>
  );
});
const DraftPickBtn = memo(function DraftPickBtn(props: { id: string; firstName: string; skill: number }) {
  return <ActBtn kind="draftPick" args={{ coworkerId: props.id }} color="var(--surface2)">{props.firstName} (skill {props.skill})</ActBtn>;
});
const CrewRow = memo(function CrewRow(props: { id: string; name: string; loyalty: number; wage: number }) {
  return (
    <li className="flex items-center justify-between text-sm" style={{ contain: "layout paint" }}>
      <span>{props.name} · loyalty {props.loyalty} · {fmt(props.wage)}/day</span>
      <ActBtn kind="fireCrew" args={{ coworkerId: props.id }} color="#3f1d1d">Fire</ActBtn>
    </li>
  );
});
const ContractRow = memo(function ContractRow(props: { id: number; desc: string; client: string; reward: number }) {
  return (
    <div className="flex items-start justify-between gap-2" style={{ contain: "layout paint" }}>
      <p className="text-sm">{props.desc} <span style={{ color: "var(--dim)" }}>— {props.client} · {fmt(props.reward)}</span></p>
      <ActBtn kind="contractAccept" args={{ id: props.id }} color="var(--surface2)">Accept</ActBtn>
    </div>
  );
});
// Standings + bet rows: the last two repeated Floor lists that were still
// inline in FloorApp — re-rendered (and repainted) on every 2.5s poll while
// their values sat unchanged, the exact mid-flick double-print setup the
// Season-2 tape still showed in the Floor list. Same treatment as the rest:
// memoized on VALUES, paint-contained tiles.
const StanceRow = memo(function StanceRow(props: { name: string; mood?: string; label: string; color: string; valueText: string }) {
  return (
    <p className="flex justify-between text-sm" style={{ contain: "layout paint" }}>
      <span>{props.name}{props.mood ? <span className="text-[11px]" style={{ color: "var(--dim)" }}> · {props.mood}</span> : null}</span>
      <span style={{ color: props.color }}>{props.label}{props.valueText}</span>
    </p>
  );
});
const BetRow = memo(function BetRow(props: {
  id: number; desc: string; stake: number; creatorName: string; settled: boolean; winnerName: string;
  entriesText: string; kind: string; canSettle: boolean; pick: string; winner: string;
  onPick: (id: number, v: string) => void; onWinner: (id: number, v: string) => void;
}) {
  return (
    <div className="tile rounded-xl p-2" style={{ background: "var(--surface2)" }}>
      <p className="text-sm">🎲 {props.desc} — stake {fmt(props.stake)} · by {props.creatorName} {props.settled ? `· SETTLED → ${props.winnerName}` : ""}</p>
      <p className="text-xs" style={{ color: "var(--dim)" }}>{props.entriesText || "no takers yet"}</p>
      {!props.settled && (
        <div className="mt-1 flex flex-wrap gap-2">
          <span className="inline-flex gap-1">
            <input aria-label="Your pick" className="w-28 rounded-lg px-2 py-1.5 text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} value={props.pick} onChange={(e) => props.onPick(props.id, e.target.value)} placeholder={props.kind === "firstCapture" ? "Operator name" : "Your pick"} />
            <ActBtn kind="betJoin" args={{ betId: props.id, pick: props.pick }} color="var(--surface)">Join bet</ActBtn>
          </span>
          {props.canSettle && props.kind === "manual" && (
            <span className="inline-flex gap-1">
              <input aria-label="Winner name" className="w-28 rounded-lg px-2 py-1.5 text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }} value={props.winner} onChange={(e) => props.onWinner(props.id, e.target.value)} placeholder="Winner name" />
              <ActBtn kind="betSettle" args={{ betId: props.id, winnerName: props.winner }} color="var(--surface)">Settle</ActBtn>
            </span>
          )}
        </div>
      )}
    </div>
  );
});
const BlocCard = memo(function BlocCard(props: { id: string; name: string; desc: string; membersText: string; mine: boolean }) {
  return (
    <div className="tile">
      <Card>
        <div className="flex items-baseline justify-between">
          <p className="font-semibold">{props.name}</p>
          {props.mine ? <span className="text-xs" style={{ color: "var(--accent)" }}>YOUR BLOC</span> : <ActBtn kind="joinBloc" args={{ blocId: props.id }} color="var(--surface2)">Join</ActBtn>}
        </div>
        <p className="text-xs" style={{ color: "var(--dim)" }}>{props.desc}</p>
        <p className="mt-1 text-xs">{props.membersText}</p>
      </Card>
    </div>
  );
});
const ServiceRow = memo(function ServiceRow(props: { id: number; kind: string; price: number; desc: string; sellerName: string; mine: boolean }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-2" style={{ contain: "layout paint" }}>
        <div>
          <p className="text-sm font-semibold">{props.kind === "leads" ? "🎯 Lead" : props.kind === "laundry" ? "🧺 Laundry route" : "🕶️ Fixer access"} — {fmt(props.price)}</p>
          <p className="text-sm" style={{ color: "var(--dim)" }}>{props.desc || "No description."} <span style={{ color: "var(--text)" }}>— {props.sellerName}</span></p>
        </div>
        {!props.mine && <ActBtn kind="serviceBuy" args={{ serviceId: props.id }}>Buy</ActBtn>}
      </div>
    </Card>
  );
});

export function FloorApp() {
  const { snap, act } = useGame();
  const me = snap.me.state;
  const [accuseId, setAccuseId] = useState(snap.meta.coworkers[0]?.id ?? "");
  const [hireId, setHireId] = useState(snap.meta.coworkers[0]?.id ?? "");
  const [betDesc, setBetDesc] = useState("");
  const [betStake, setBetStake] = useState("");
  const [betPick, setBetPick] = useState<Record<number, string>>({});
  const [settleWinner, setSettleWinner] = useState<Record<number, string>>({});
  const [huddleReason, setHuddleReason] = useState("");
  const [appealAmt, setAppealAmt] = useState<Record<number, string>>({});
  const [safeAmt, setSafeAmt] = useState("");
  const [view, setView] = useSubView("floor", "today", ["today", "politics", "crew", "safety"] as const);
  const [boardCap, setBoardCap] = useState(8);
  const [standingQuery, setStandingQuery] = useState("");
  const onBetPick = useCallback((id: number, v: string) => setBetPick((prev) => ({ ...prev, [id]: v })), []);
  const onSettleWinner = useCallback((id: number, v: string) => setSettleWinner((prev) => ({ ...prev, [id]: v })), []);

  const board = [
    ...snap.players.map((p) => ({ name: p.name, today: p.todayEarned, season: snap.world.coworkers ? undefined : undefined, me: p.id === snap.me.id, tag: `Tier ${p.tier}` })),
    ...snap.meta.coworkers.map((c) => ({ name: c.name, today: Math.round(snap.world.coworkers[c.id]?.todayEarned ?? 0), me: false, tag: snap.meta.blocs.find((b) => b.id === c.bloc)?.name ?? "" })),
  ].sort((a, b) => b.today - a.today);

  const draft = snap.world.draft;
  const myTurn = draft ? draft.order[draft.turnIdx] === snap.me.id : false;
  const script = snap.world.script;

  return (
    <div>
      <SubNav label="Floor sections" value={view} onChange={setView}
        options={[
          { id: "today", label: "📅 Today" },
          { id: "politics", label: "🗳 Politics" },
          { id: "crew", label: "🧑‍🤝‍🧑 Crew" },
          { id: "safety", label: "🛟 Safety & bets" },
        ]} />
      {view === "today" && (<div>
      <Card style={{ borderColor: "var(--amber)" }}>
        <p className="text-sm font-semibold">⚖️ THE BALANCE LAW — printed by Sal, non-negotiable</p>
        <p className="mt-1 font-mono text-sm">Quota: {fmt(snap.me.quota)}/day (Tier {me.tier}) · Payouts: ×{snap.me.payoutMult.toFixed(2)}</p>
        {snap.me.quota !== snap.me.quotaBase && (
          <p className="text-xs" style={{ color: "var(--dim)" }}>Base quota is {fmt(snap.me.quotaBase)} — Sal's mood bends it to {fmt(snap.me.quota)} today ({snap.world.salMood.kind === "generous" ? "generous, −10%" : "sour, +5%"}). The bent number is the one you're judged against.</p>
        )}
        <p className="text-xs" style={{ color: "var(--dim)" }}>Quotas climb <b>+10%</b> per tier; payouts climb <b>+15%</b> per tier — the pay outruns the quota, on purpose. Today: {fmt(me.todayEarned)} banked · {me.daysMet} {plural(me.daysMet, "quota", "quotas")} met · {me.strikes} {plural(me.strikes, "strike", "strikes")} this season{me.center.independent ? " · INDEPENDENT — no quota, no Sal" : ""}</p>
        <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>Strike rule: miss quota on a weekday and it's a strike (−5 cred, and cred never drops below 0), posted to Notices naming the day it judges — including days that roll over while you're away. Strikes are cred pressure ONLY: there is no strike limit and Sal never fires an operator over strikes — what ends a run is the federal case (capture), not the strike count. The count resets to 0 every new season, same as quotas. One free pass: a scoreless Day 1, because a first day you never got going doesn't strike.</p>
        <p className="mt-1 text-xs font-semibold" style={{ color: snap.world.salMood.kind === "generous" ? "var(--accent)" : snap.world.salMood.kind === "sour" ? "var(--red)" : "var(--dim)" }}>
          Sal today: {snap.world.salMood.kind === "generous" ? "GENEROUS — quota's 10% lighter. Somebody's kid must've called him 'coach.'" : snap.world.salMood.kind === "sour" ? "SOUR — quota's 5% heavier and he's counting dials. Keep your head down and your numbers up." : "STANDARD — business as usual on the floor."}
        </p>
        {snap.world.tableGoal && (
          <div className="mt-2">
            <Meter label={snap.world.tableGoal.done ? `🎯 ${snap.world.tableGoal.desc} — DONE (${snap.world.tableGoal.reward})` : `🎯 ${snap.world.tableGoal.desc}`} value={snap.world.tableGoal.progress} max={snap.world.tableGoal.target} color="var(--amber)" />
          </div>
        )}
      </Card>

      {snap.world.stickyNote && (
        <div className="mt-3 rounded-xl p-3" style={{ background: "#fef9c3", color: "#713f12" }}>
          <p className="text-xs font-bold uppercase tracking-wide">📝 On Sal's monitor</p>
          <p className="mt-0.5 text-sm font-medium">{snap.world.stickyNote}</p>
        </div>
      )}

      {snap.world.challenge && (
        <Card style={{ marginTop: 12, borderColor: "var(--amber)" }}>
          <p className="text-sm font-semibold">🎯 Daily challenge — {snap.world.challenge.desc}</p>
          <p className="text-xs" style={{ color: "var(--dim)" }}>Reward {fmt(snap.world.challenge.reward)} · your progress: {me.challengeDoneDay === snap.world.day ? "DONE ✓ — paid" : `${me.challengeProgress}/${snap.world.challenge.target}`}</p>
        </Card>
      )}

      <SectionTitle>Leaderboard — today</SectionTitle>
      <Card>
        <ol className="space-y-1">
          {board.slice(0, boardCap).map((r, i) => (
            <BoardRow key={r.name} rank={i + 1} name={r.name} tag={r.tag} today={r.today} me={r.me} />
          ))}
        </ol>
        <ShowMore shown={Math.min(boardCap, board.length)} total={board.length} noun="operators"
          onMore={() => setBoardCap((n) => n + 11)} />
      </Card>

      <SectionTitle>Script of the day — vote</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>The room votes each morning; tomorrow the winning script pays its bonus floor-wide.</p>
        {script.live >= 0 && snap.meta.scripts[script.live] && (
          <p className="mt-1 text-xs font-semibold" style={{ color: "var(--accent)" }}>Live today (yesterday's winner): {snap.meta.scripts[script.live]!.name} — {snap.meta.scripts[script.live]!.bonus}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          {script.options.map((optIdx, i) => {
            const s = snap.meta.scripts[optIdx];
            return <ActBtn key={i} kind="scriptVote" args={{ idx: i }} color={script.votes[String(snap.me.id)] === i ? "var(--accent-dim)" : "var(--surface2)"}>{s ? `${s.name} — ${s.bonus}` : `Script ${i + 1}`}</ActBtn>;
          })}
        </div>
      </Card>

      </div>)}
      {view === "politics" && (<div>
      <SectionTitle>Floor politics — blocs & standings</SectionTitle>
      <div className="space-y-2">
        {snap.meta.blocs.map((b) => {
          const members = snap.meta.coworkers.filter((c) => c.bloc === b.id).map((c) => c.name.split(" ")[0]);
          const playersIn = snap.players.filter((p) => p.blocId === b.id).map((p) => p.name);
          return <BlocCard key={b.id} id={b.id} name={b.name} desc={b.desc} membersText={[...members, ...playersIn].join(" · ")} mine={me.blocId === b.id} />;
        })}
      </div>
      <Card style={{ marginTop: 8 }}>
        <p className="text-sm font-semibold">Your standings</p>
        <div className="mt-2">
          <SearchBox label="Search standings" value={standingQuery} onChange={setStandingQuery} placeholder="Search coworkers…" />
        </div>
        <div className="mt-1 space-y-1">
          {snap.players.filter((p) => p.id !== snap.me.id).map((p) => {
            const mine = me.stance[`p:${p.id}`] ?? 0;
            const s = stanceLabel(mine);
            return <StanceRow key={p.id} name={p.name} label={s.t} color={s.c} valueText={` (${mine > 0 ? "+" : ""}${mine})`} />;
          })}
          {snap.meta.coworkers
            .filter((c) => !standingQuery.trim() || c.name.toLowerCase().includes(standingQuery.trim().toLowerCase()))
            .slice(0, standingQuery.trim() ? 17 : 6)
            .map((c) => {
            const v = me.stance[c.id] ?? 0; const s = stanceLabel(v);
            return <StanceRow key={c.id} name={c.name} mood={snap.world.moods.coworkers[c.id] ?? "steady"} label={s.t} color={s.c} valueText="" />;
          })}
          {!standingQuery.trim() && snap.meta.coworkers.length > 6 && (
            <p className="text-xs" style={{ color: "var(--dim)" }}>Showing 6 of {snap.meta.coworkers.length} coworkers — search to find the rest.</p>
          )}
        </div>
        {me.receipts.length > 0 && (
          <div className="mt-2">
            <p className="text-xs font-semibold" style={{ color: "var(--dim)" }}>RECEIPTS — stance history with names and days</p>
            <ul className="mt-1 space-y-0.5">{me.receipts.slice(-6).reverse().map((r, i) => <li key={i} className="text-xs" style={{ color: "var(--dim)" }}>· {r.text}</li>)}</ul>
          </div>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          {snap.players.filter((p) => p.id !== snap.me.id).map((p) => (
            <span key={p.id} className="flex w-full flex-wrap gap-1">
              <ActBtn kind="heatBuddy" args={{ toId: p.id }} color="var(--surface2)">Heat-buddy {p.name.split(" ")[0]}</ActBtn>
              <ActBtn kind="gift" args={{ toId: p.id }} color="var(--surface2)">Gift $25</ActBtn>
              <ActBtn kind="alibi" args={{ toId: p.id }} color="var(--surface2)">Vouch (alibi)</ActBtn>
              <ActBtn kind="sabotage" args={{ toId: p.id, kind: "rumor" }} color="#3f1d1d">Plant rumor</ActBtn>
              <ActBtn kind="sabotage" args={{ toId: p.id, kind: "poach" }} color="#3f1d1d">Poach a regular</ActBtn>
            </span>
          ))}
        </div>
      </Card>

      <SectionTitle>Rival floor — {snap.world.rival.name}{snap.world.rival.sal ? " (Sal's new operation)" : ""}</SectionTitle>
      <Card>
        <div className="flex items-baseline justify-between text-sm">
          <span>Their net worth (the whole floor, pooled)</span>
          <span className="font-mono">{fmt(snap.world.rival.netWorth)}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between text-sm">
          <span>Your net worth</span>
          <span className="font-mono" style={{ color: "var(--accent)" }}>{fmt(snap.me.netWorth)}</span>
        </div>
        <p className="mt-1 text-xs font-semibold" style={{ color: snap.me.netWorth >= snap.world.rival.netWorth ? "var(--accent)" : "var(--red)" }}>
          {snap.me.netWorth >= snap.world.rival.netWorth ? "You're winning the race across town. They know your name over there." : "You're BEHIND. The rival floor grows every day — poaching, closing, compounding. The race to a billion has two lanes."}
        </p>
      </Card>

      </div>)}
      {view === "crew" && (<div>
      <SectionTitle>Break room</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>The vending machine hums. The yogurt expired in March. This is the floor's sacred text. (Snacks: stress -2. Yogurt eaten so far: {me.yogurt})</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ActBtn kind="vendingBuy" args={{ itemId: "chips" }} color="var(--surface2)">Chips $2</ActBtn>
          <ActBtn kind="vendingBuy" args={{ itemId: "soda" }} color="var(--surface2)">Soda $2</ActBtn>
          <ActBtn kind="vendingBuy" args={{ itemId: "candy" }} color="var(--surface2)">Candy $2</ActBtn>
          <ActBtn kind="vendingBuy" args={{ itemId: "yogurt" }} color="var(--surface2)">The Yogurt $2</ActBtn>
        </div>
      </Card>

      <SectionTitle>Favors board — bloc economy</SectionTitle>
      <Card>
        {snap.world.favors.length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>No favors posted today. The board refreshes at rollover.</p>}
        <div className="space-y-2">
          {snap.world.favors.map((f) => (
            <FavorRow key={f.id} id={f.id} text={f.text} fromName={snap.meta.coworkers.find((c) => c.id === f.fromId)?.name ?? f.fromId} reward={f.reward} />
          ))}
        </div>
      </Card>

      <SectionTitle>Floor lead — season vote</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>Majority of operators elects the season's floor lead. Backing the winner earns cred. {snap.world.leadVote?.winner ? `Current lead: ${snap.meta.coworkers.find((c) => c.id === snap.world.leadVote!.winner)?.name ?? snap.world.leadVote.winner}.` : "No majority yet."}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {snap.meta.coworkers.slice(0, 8).map((c) => (
            <ActBtn key={c.id} kind="leadVote" args={{ coworkerId: c.id }} color={snap.world.leadVote?.votes[String(snap.me.id)] === c.id ? "var(--accent-dim)" : "var(--surface2)"}>{c.name.split(" ")[0]}</ActBtn>
          ))}
        </div>
      </Card>

      {me.poach && (
        <Card style={{ marginTop: 12, borderColor: "var(--amber)" }}>
          <p className="text-sm font-semibold">🚪 Poach attempt — {snap.meta.coworkers.find((c) => c.id === me.poach!.coworkerId)?.name ?? me.poach.coworkerId} has an offer</p>
          <p className="text-xs" style={{ color: "var(--dim)" }}>The rival floor offered {fmt(me.poach.offer)} to jump. Counter at 60% ({fmt(Math.round(me.poach.offer * 0.6))}) to keep them and buy loyalty — or let them walk.</p>
          <div className="mt-2 flex gap-2">
            <ActBtn kind="poachCounter">Counter-offer</ActBtn>
            <ActBtn kind="poachWalk" color="#3f1d1d">Let them walk</ActBtn>
          </div>
        </Card>
      )}

      <SectionTitle>Open house — recruiting</SectionTitle>
      <Card>
        {me.openHouse ? (
          <div>
            <p className="text-sm"><b>{me.openHouse.name}</b> — "{me.openHouse.trait}"</p>
            <p className="text-xs" style={{ color: "var(--dim)" }}>Asking {fmt(me.openHouse.wage)}/day. One in seven candidates is a federal plant. The interview is your only metal detector.</p>
            <div className="mt-2 flex gap-2">
              <ActBtn kind="hireCandidate">Hire</ActBtn>
              <ActBtn kind="dismissCandidate" color="var(--surface2)">Send home</ActBtn>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-sm" style={{ color: "var(--dim)" }}>Hold an open house: a candidate walks in, you read the mini-interview, you decide. Crew feed your center; plants feed the task force.</p>
            <div className="mt-2"><ActBtn kind="openHouse" color="var(--surface2)">Hold an open house</ActBtn></div>
          </div>
        )}
      </Card>

      <SectionTitle>The informant</SectionTitle>
      <Card>
        <p className="text-sm" style={{ color: "var(--dim)" }}>One of the 17 coworkers is the task force's CI. Accusations are public events — a wrong one costs heat and standing. {snap.world.informantKnown ? "You know who it is." : ""} {snap.world.informantFed ? "Currently eating your disinformation." : ""}</p>
        <div className="mt-2 flex gap-2">
          <select aria-label="Accuse a coworker" className="min-w-0 flex-1 rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={accuseId} onChange={(e) => setAccuseId(e.target.value)}>
            {snap.meta.coworkers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <ActBtn kind="accuse" args={{ coworkerId: accuseId }} color="#3f1d1d" confirmText="Tap again — accusations are PUBLIC">Accuse</ActBtn>
        </div>
        {snap.world.informantKnown && <div className="mt-2"><ActBtn kind="feedInformant">Feed the CI false info</ActBtn></div>}
        <div className="mt-2 flex flex-wrap gap-2">
          <ActBtn kind="shred" color="var(--surface2)">Shred-It (case -8, costs a call slot)</ActBtn>
          <ActBtn kind="lineCheck" color="var(--surface2)">Run today's line sweep check</ActBtn>
        </div>
      </Card>

      {(draft || me.crew.length > 0) && (
        <>
          <SectionTitle>{draft ? `Season ${draft.season} draft ${myTurn ? "— YOUR PICK" : ""}` : "Your crew"}</SectionTitle>
          <Card>
            {draft && <p className="text-xs" style={{ color: "var(--dim)" }}>Snake draft from the shared coworker pool. {myTurn ? "It's your pick — choose below." : `Waiting on pick #${draft.turnIdx + 1}.`}</p>}
            {me.crew.length > 0 && (
              <ul className="mb-2 space-y-1">
                {me.crew.map((c) => {
                  const cw = snap.meta.coworkers.find((x) => x.id === c.coworkerId);
                  return <CrewRow key={c.coworkerId} id={c.coworkerId} name={cw?.name ?? c.coworkerId} loyalty={c.loyalty} wage={c.wage} />;
                })}
              </ul>
            )}
            {draft && myTurn && (
              <div className="flex flex-wrap gap-1.5">
                {snap.meta.coworkers.filter((c) => !Object.values(draft.picked).flat().includes(c.id)).map((c) => (
                  <DraftPickBtn key={c.id} id={c.id} firstName={c.name.split(" ")[0] ?? c.name} skill={c.skill} />
                ))}
              </div>
            )}
            <div className="mt-2 flex gap-2">
              <select aria-label="Hire a coworker" className="min-w-0 flex-1 rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={hireId} onChange={(e) => setHireId(e.target.value)}>
                {snap.meta.coworkers.map((c) => <option key={c.id} value={c.id}>{c.name} — skill {c.skill}</option>)}
              </select>
              <ActBtn kind="hireCrew" args={{ coworkerId: hireId }} color="var(--surface2)">Hire (market wage)</ActBtn>
            </div>
            <p className="mt-1 text-[11px]" style={{ color: "var(--dim)" }}>Crew feed your center's income. If they're ever arrested, loyalty rolls: the loyal stay silent and shrink the case; the broke ones sing.</p>
          </Card>
        </>
      )}

      </div>)}
      {view === "safety" && (<div>
      <SectionTitle>Room safety nets</SectionTitle>
      <Card>
        <p className="text-sm"><b>Mutual insurance pool:</b> {fmt(snap.world.insurancePool)} in the pool · {snap.world.insuranceMembers.length} {plural(snap.world.insuranceMembers.length, "member", "members")}</p>
        {!me.hasInsurance && <div className="mt-1"><ActBtn kind="insuranceJoin">Join the pool ($60/day, up to $1,500 back on capture)</ActBtn></div>}
        <p className="mt-3 text-sm"><b>Safehouse network:</b> {fmt(snap.world.safehouse.fund)} funded · level {snap.world.safehouse.level} (usable by any member's fugitive at level 1+)</p>
        <form className="mt-1 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (safeAmt) { void act("safehouseFund", { amount: Number(safeAmt) }); setSafeAmt(""); } }}>
          <input aria-label="Safehouse contribution" type="number" min={10} className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={safeAmt} onChange={(e) => setSafeAmt(e.target.value)} placeholder="Contribute $" />
          <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Fund</button>
        </form>
        <p className="mt-3 text-sm"><b>Bail rotation:</b> {snap.world.bailRotation.map((id) => snap.players.find((p) => p.id === id)?.name ?? `#${id}`).join(" → ") || "—"}</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {snap.players.filter((p) => p.status === "jailed" && p.id !== snap.me.id).map((p) => (
            <ActBtn key={p.id} kind="bailOut" args={{ targetId: p.id }}>Post {p.name.split(" ")[0]}'s bail ($800)</ActBtn>
          ))}
          {snap.players.filter((p) => p.status === "lifer" && p.id !== snap.me.id).map((p) => (
            <span key={p.id} className="inline-flex gap-1">
              <input aria-label={`Appeal contribution for ${p.name}`} type="number" min={10} className="w-24 rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={appealAmt[p.id] ?? ""} onChange={(e) => setAppealAmt({ ...appealAmt, [p.id]: e.target.value })} placeholder="$" />
              <ActBtn kind="appealFund" args={{ targetId: p.id, amount: Number(appealAmt[p.id] ?? 0) }}>Fund {p.name.split(" ")[0]}'s appeal</ActBtn>
            </span>
          ))}
        </div>
        {(me.status === "jailed" || me.status === "lifer") && snap.players.length > 1 && (
          <div className="mt-3 rounded-xl p-2" style={{ background: "#3f1d1d" }}>
            <p className="text-sm font-semibold">The plea deal is on the table</p>
            <p className="text-xs" style={{ color: "var(--dim)" }}>Name another operator: their federal case jumps, your time shrinks, and the wire prints it. The Snitch plaque is forever. Negotiate first if you want — the AUSA's offer improves as you hold out{me.pleaOffer > 0 ? `, and right now it stands at ${me.pleaOffer}% off` : ""}.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <ActBtn kind="pleaNegotiate" color="var(--surface2)">Negotiate the offer</ActBtn>
              {snap.players.filter((p) => p.id !== snap.me.id).map((p) => (
                <ActBtn key={p.id} kind="pleaName" args={{ targetId: p.id }} color="#7f1d1d" confirmText={`Tap again to NAME ${p.name}`}>Name {p.name}</ActBtn>
              ))}
            </div>
          </div>
        )}
        <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (huddleReason.trim()) { void act("huddle", { reason: huddleReason }); setHuddleReason(""); } }}>
          <input aria-label="Huddle reason" className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={huddleReason} onChange={(e) => setHuddleReason(e.target.value)} placeholder="Emergency huddle reason…" maxLength={120} />
          <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "#7c2d12", border: "1px solid var(--border)", color: "#fed7aa" }}>🚨 Huddle</button>
        </form>
      </Card>

      <SectionTitle>Pot & betting pool</SectionTitle>
      <Card>
        <p className="text-sm"><b>Weekly pot contract:</b> {snap.world.pot && !snap.world.pot.done ? `${fmt(snap.world.pot.total)} in — first corporate close of the season sweeps it.` : snap.world.pot?.done ? "Taken this season." : "Not started."}</p>
        <div className="mt-1"><ActBtn kind="potJoin">Buy in ($200)</ActBtn></div>
        <div className="mt-3 space-y-2">
          {snap.world.bets.map((b) => (
            <BetRow key={b.id} id={b.id} desc={b.desc} stake={b.stake} creatorName={b.creatorName}
              settled={b.settled} winnerName={b.winnerName ?? ""} kind={b.kind}
              entriesText={b.entries.map((e) => `${e.name}: ${e.pick}`).join(" · ")}
              canSettle={b.creatorId === snap.me.id || snap.me.isHost}
              pick={betPick[b.id] ?? ""} winner={settleWinner[b.id] ?? ""}
              onPick={onBetPick} onWinner={onSettleWinner} />
          ))}
        </div>
        <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (betDesc.trim() && betStake) { void act("betCreate", { desc: betDesc, stake: Number(betStake), kind: "manual" }); setBetDesc(""); setBetStake(""); } }}>
          <input aria-label="Bet description" className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={betDesc} onChange={(e) => setBetDesc(e.target.value)} placeholder="New side bet…" maxLength={120} />
          <input aria-label="Bet stake" type="number" min={10} className="w-24 rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={betStake} onChange={(e) => setBetStake(e.target.value)} placeholder="Stake $" />
          <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Post</button>
        </form>
        <button type="button" className="mt-2 text-sm" style={{ color: "var(--accent)" }} onClick={() => void act("betCreate", { desc: "First operator captured this season", stake: 100, kind: "firstCapture" })}>Post the $100 first-capture pool</button>
      </Card>
      </div>)}
    </div>
  );
}

export function EmpireApp() {
  const { snap, act } = useGame();
  const me = snap.me.state;
  const [centerName, setCenterName] = useState(me.center.name);
  const [synName, setSynName] = useState("");
  const [synFund, setSynFund] = useState("");
  const syn = snap.world.syndicate;
  const nextStage = me.center.stage + 1;
  const [view, setView] = useSubView("empire", "center", ["center", "build", "syndicate"] as const);
  return (
    <div>
      {snap.world.raid?.active && (
        <Card style={{ borderColor: "var(--red)", marginBottom: 12 }}>
          <p className="font-semibold" style={{ color: "var(--red)" }}>🚐 RAID TONIGHT on the syndicate center</p>
          <p className="text-sm" style={{ color: "var(--dim)" }}>Every owner shreds — fastest hands take the salvage bonus when it resolves at day rollover.</p>
          <div className="mt-2"><ActBtn kind="shred" color="#7f1d1d">🗑️ SHRED (you: {snap.world.raid.shreds[String(snap.me.id)] ?? 0})</ActBtn></div>
        </Card>
      )}
      <SubNav label="Empire sections" value={view} onChange={setView}
        options={[
          { id: "center", label: "🏢 Your center" },
          { id: "build", label: "🧱 Build pieces" },
          { id: "syndicate", label: "🤝 Syndicate" },
        ]} />
      {view === "center" && (<>
      <Card>
        <p className="font-semibold">{me.center.name || "Your center"} — Stage {me.center.stage}/4 {me.center.independent && <span style={{ color: "var(--accent)" }}>· INDEPENDENT</span>}</p>
        <p className="text-sm" style={{ color: "var(--dim)" }}>
          {me.center.stage === 0 ? "Unlocks at the first stage purchase. Built piece by piece: it earns daily against real rent and wages, and it's a raid target with your name on the door." : "Daily income lands at rollover, minus rent and staff wages. Size feeds your federal case — soundproofing and a legal office pay for themselves."}
        </p>
        {me.center.stage === 0 || nextStage <= 4 ? (
          <div className="mt-2">
            <ActBtn kind="centerStage" disabled={nextStage > 4}>Open Stage {Math.min(nextStage, 4)} — {fmt(CENTER_STAGE_COSTS[Math.min(nextStage, 4)] ?? 0)}</ActBtn>
          </div>
        ) : null}
        {me.center.stage >= 1 && !me.center.independent && (
          <div className="mt-2"><ActBtn kind="quitSal" color="#3f1d1d" confirmText="Tap again to QUIT SAL — quotas end, he becomes a rival">Quit Sal & go independent</ActBtn></div>
        )}
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void act("centerName", { name: centerName }); }}>
          <input aria-label="Center name" className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={centerName} onChange={(e) => setCenterName(e.target.value)} placeholder="Name your center…" maxLength={40} />
          <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}>Name it</button>
        </form>
      </Card>

      </>)}
      {view === "build" && (<>
      <SectionTitle>Build it piece by piece</SectionTitle>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(CENTER_PIECES).map(([key, piece]) => {
          const owned = me.center.pieces.filter((p) => p === key).length;
          return (
            <Card key={key}>
              <p className="text-sm font-semibold">{piece.name}{owned > 0 ? ` ×${owned}` : ""}</p>
              <p className="text-xs" style={{ color: "var(--dim)" }}>{fmt(piece.price)} · needs Stage {piece.minStage}</p>
              <div className="mt-1"><ActBtn kind="centerBuy" args={{ piece: key }} color="var(--surface2)" disabled={me.center.stage < piece.minStage}>Buy</ActBtn></div>
            </Card>
          );
        })}
      </div>

      {me.crew.length > 0 && (
        <>
          <SectionTitle>Staff your center</SectionTitle>
          <Card>
            <p className="text-xs" style={{ color: "var(--dim)" }}>Assign a department with each staffing: three or more on one desk pays a 15% specialization bonus at rollover. Current desks: {Object.entries(me.staffVerticals).map(([id, v]) => `${snap.meta.coworkers.find((x) => x.id === id)?.name.split(" ")[0] ?? id}→${v}`).join(" · ") || "none assigned"}</p>
            <div className="mt-2 space-y-2">
              {me.crew.map((c) => {
                const cw = snap.meta.coworkers.find((x) => x.id === c.coworkerId);
                const staffed = me.center.staff.includes(c.coworkerId);
                return (
                  <div key={c.coworkerId} className="flex items-center gap-2">
                    <span className="flex-1 text-sm">{cw?.name ?? c.coworkerId} {staffed ? "✓" : ""}</span>
                    <StaffBtn coworkerId={c.coworkerId} staffed={staffed} />
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      </>)}
      {view === "syndicate" && (<>
      <SectionTitle>The syndicate — co-owned center</SectionTitle>
      {!syn ? (
        <Card>
          <p className="text-sm" style={{ color: "var(--dim)" }}>One center owned by the room: shared costs, shared income, hire decisions in the open, and a raid that lands on every owner's door at once.</p>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void act("syndicateFound", { name: synName || "The Syndicate" }); }}>
            <input aria-label="Syndicate name" className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={synName} onChange={(e) => setSynName(e.target.value)} placeholder="Syndicate name" maxLength={40} />
            <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Found it ($2,500)</button>
          </form>
        </Card>
      ) : (
        <Card>
          <p className="font-semibold">“{syn.name}” — Stage {syn.stage} · Treasury {fmt(syn.balance)}</p>
          <p className="text-xs" style={{ color: "var(--dim)" }}>Owners: {syn.owners.map((id) => snap.players.find((p) => p.id === id)?.name ?? `#${id}`).join(", ")} · Pieces: {syn.pieces.length}</p>
          {!syn.owners.includes(snap.me.id) && <div className="mt-2"><ActBtn kind="syndicateJoin">Buy in ($1,200)</ActBtn></div>}
          {syn.owners.includes(snap.me.id) && (
            <div className="mt-2 space-y-2">
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (synFund) { void act("syndicateFund", { amount: Number(synFund) }); setSynFund(""); } }}>
                <input aria-label="Syndicate funding" type="number" min={10} className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={synFund} onChange={(e) => setSynFund(e.target.value)} placeholder="Fund the treasury $" />
                <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}>Fund</button>
              </form>
              <div className="flex flex-wrap gap-2">
                {Object.entries(CENTER_PIECES).map(([key, piece]) => (
                  <ActBtn key={key} kind="syndicateBuy" args={{ piece: key }} color="var(--surface2)">{piece.name} ({fmt(piece.price)})</ActBtn>
                ))}
                <ActBtn kind="syndicateStage" color="var(--surface2)">Upgrade stage</ActBtn>
                <ActBtn kind="syndicateWithdraw" color="var(--surface2)">Withdraw share &amp; leave</ActBtn>
              </div>
            </div>
          )}
        </Card>
      )}
      </>)}
    </div>
  );
}

function StaffBtn({ coworkerId, staffed }: { coworkerId: string; staffed: boolean }) {
  const { act } = useGame();
  const [vertical, setVertical] = useState("Medicare");
  return (
    <span className="inline-flex gap-1">
      <select aria-label="Department" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={vertical} onChange={(e) => setVertical(e.target.value)}>
        {["Medicare", "Warranty", "Tech Support", "Tax", "Crypto", "Romance", "Lottery", "Wire Fraud"].map((v) => <option key={v} value={v}>{v}</option>)}
      </select>
      <button type="button" disabled={staffed} className="rounded-xl px-3 py-2 text-sm font-medium disabled:opacity-40" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
        onClick={() => void act("centerStaff", { coworkerId, vertical })}>{staffed ? "Staffing" : "Staff them"}</button>
    </span>
  );
}

// ---------- Basement / Stats / Numbers / Plaques / Store / Settings ----------
import { BUILD_VERSION } from "../ui";
import { api } from "../api";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

export function BasementApp() {
  const { snap, act } = useGame();
  const me = snap.me.state;
  const [kind, setKind] = useState("leads");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");
  const [bTarget, setBTarget] = useState(snap.players.find((p) => p.id !== snap.me.id)?.id ?? 0);
  const [bAmount, setBAmount] = useState("");
  const locked = me.confiscated.includes("basement");
  const [view, setView] = useSubView("basement", "contracts", ["contracts", "burners", "services", "bounties"] as const);
  const [serviceQuery, setServiceQuery] = useState("");
  const [serviceCap, setServiceCap] = useState(8);
  const visibleServices = snap.world.services.filter((sv) => {
    const needle = serviceQuery.trim().toLowerCase();
    return !needle || `${sv.kind} ${sv.desc} ${sv.sellerName}`.toLowerCase().includes(needle);
  });
  return (
    <div>
      {locked && (
        <Card style={{ borderColor: "var(--red)" }}>
          <p className="font-semibold" style={{ color: "var(--red)" }}>🔒 Your Basement line was confiscated in the seizure.</p>
          <p className="text-sm" style={{ color: "var(--dim)" }}>The old credentials are evidence. A fresh dead-drop costs {me.ricoUnlocked ? "$300 — Rico's rate, for people who've been inside" : "$500"}.</p>
          <div className="mt-2"><ActBtn kind="basementBuyback">Buy fresh access ({me.ricoUnlocked ? "$300" : "$500"})</ActBtn></div>
        </Card>
      )}
      <SubNav label="Basement sections" value={view} onChange={setView}
        options={[
          { id: "contracts", label: "📋 Contracts", badge: snap.world.contracts.length },
          { id: "burners", label: "🔥 Burners & leads" },
          { id: "services", label: "🛠 Services", badge: snap.world.services.length },
          { id: "bounties", label: "🎯 Bounties", badge: snap.world.bounties.filter((b) => !b.claimedBy).length },
        ]} />
      {view === "contracts" && (<>
      <SectionTitle>Contracts board — commissioned work</SectionTitle>
      <Card>
        {me.contractActive ? (
          <p className="text-sm">Active commission: <b>{me.contractActive.desc}</b> — {me.contractActive.progress}/{me.contractActive.n} · pays {fmt(me.contractActive.reward)} on completion (client: {me.contractActive.client}).</p>
        ) : snap.world.contracts.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--dim)" }}>The board's empty — new commissions post at rollover.</p>
        ) : (
          <div className="space-y-2">
            {snap.world.contracts.map((c) => (
              <ContractRow key={c.id} id={c.id} desc={c.desc} client={c.client} reward={c.reward} />
            ))}
          </div>
        )}
      </Card>
      </>)}
      {view === "burners" && (<>
      <SectionTitle>Burners & premium leads</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>Burner numbers shed heat — $100 / $200 / $300, shedding −12 / −8 / −5 heat, hard cap of 3 per season. The loop is closed by arithmetic, not by trust. A stocked burner (the tutorial's starter bundle) spends free on the same ladder.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ActBtn kind="burnerBuy" color="var(--surface2)">Buy a burner (#{me.burnersSeason + 1} this season)</ActBtn>
          {(me.burnerStock ?? 0) > 0 && <ActBtn kind="burnerUse" color="var(--accent-dim)">Use stocked burner (free) — {me.burnerStock} in hand</ActBtn>}
          <ActBtn kind="premiumLead" color="var(--surface2)">Premium lead ($150)</ActBtn>
          <ActBtn kind="lifeline" args={{ kind: "gordy" }} color="var(--surface2)">Ask Gordy for a tip</ActBtn>
        </div>
      </Card>
      </>)}
      {view === "services" && (<>
      <SectionTitle>Player-run services</SectionTitle>
      <p className="-mt-1 text-xs" style={{ color: "var(--dim)" }}>Operators selling to operators: leads, laundry routes, fixer access — at player-set prices. The room is each other's Basement.</p>
      {snap.world.services.length > 3 && (
        <div className="mt-2">
          <SearchBox label="Search services" value={serviceQuery}
            onChange={(v) => { setServiceQuery(v); setServiceCap(8); }} placeholder="Search services or sellers…" />
        </div>
      )}
      <div className="mt-2 space-y-2">
        {visibleServices.slice(0, serviceCap).map((s) => (
          <ServiceRow key={s.id} id={s.id} kind={s.kind} price={s.price} desc={s.desc} sellerName={s.sellerName} mine={s.sellerId === snap.me.id} />
        ))}
        {snap.world.services.length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>No listings yet. Post the first one below.</p>}
        {snap.world.services.length > 0 && visibleServices.length === 0 && (
          <p className="text-sm" style={{ color: "var(--dim)" }}>No services match "{serviceQuery.trim()}".</p>
        )}
      </div>
      <ShowMore shown={Math.min(serviceCap, visibleServices.length)} total={visibleServices.length} noun="services"
        onMore={() => setServiceCap((n) => n + 8)} />
      <Card style={{ marginTop: 8 }}>
        <div className="grid grid-cols-3 gap-2">
          <select aria-label="Service kind" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="leads">Leads</option>
            <option value="laundry">Laundry route</option>
            <option value="fixer">Fixer access</option>
          </select>
          <input aria-label="Service description" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What are you selling?" maxLength={120} />
          <input aria-label="Service price" type="number" min={10} className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price $" />
        </div>
        <button type="button" className="mt-2 w-full rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-40" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }} disabled={!price || locked}
          onClick={() => { void act("serviceList", { kind, desc, price: Number(price) }); setDesc(""); setPrice(""); }}>
          List it on the board
        </button>
      </Card>

      </>)}
      {view === "bounties" && (<>
      <SectionTitle>Bounties — PvP with receipts</SectionTitle>
      <div className="space-y-2">
        {snap.world.bounties.filter((b) => !b.claimedBy).map((b) => (
          <Card key={b.id}><p className="text-sm">🎯 <b>{fmt(b.amount)}</b> on <b>{b.targetName}</b> ({b.kind}) — posted by {b.posterName}. First operator to land sabotage/exposure collects automatically.</p></Card>
        ))}
        {snap.world.bounties.filter((b) => b.claimedBy).slice(-3).map((b) => (
          <Card key={b.id}><p className="text-sm" style={{ color: "var(--dim)" }}>✅ {b.claimedBy} collected {fmt(b.amount)} on {b.targetName}.</p></Card>
        ))}
      </div>
      {snap.players.length > 1 && (
        <Card style={{ marginTop: 8 }}>
          <div className="flex gap-2">
            <select aria-label="Bounty target" className="min-w-0 flex-1 rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={bTarget} onChange={(e) => setBTarget(Number(e.target.value))}>
              {snap.players.filter((p) => p.id !== snap.me.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input aria-label="Bounty amount" type="number" min={50} className="w-28 rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={bAmount} onChange={(e) => setBAmount(e.target.value)} placeholder="Amount $" />
            <ActBtn kind="bountyPost" args={{ toId: bTarget, amount: Number(bAmount || 0), kind: "sabotage" }} disabled={!bAmount}>Post</ActBtn>
          </div>
          <p className="mt-1 text-[11px]" style={{ color: "var(--dim)" }}>Escrowed up front. Paid on proof events — a landed rumor or poach.</p>
        </Card>
      )}
      {snap.world.bounties.length === 0 && (
        <p className="text-sm" style={{ color: "var(--dim)" }}>No bounties posted. {snap.players.length > 1 ? "Post the first one above." : "Bounties unlock when partners join."}</p>
      )}
      </>)}
    </div>
  );
}

export function StatsApp() {
  const { snap } = useGame();
  const me = snap.me.state;
  const [hostId, setHostId] = useState(-1);
  const offshoreTotal = me.offshore.caymans + me.offshore.panama + me.offshore.dubai + (me.offshore.okafor ?? 0);
  const seizureEst = Math.round(Math.max(0, me.balance) * (me.fixerAccess ? 0.6 : 0.85));
  const [view, setView] = useSubView("stats", "overview", ["overview", "survival", "file", "endings"] as const);
  return (
    <div>
      <SubNav label="Stats sections" value={view} onChange={setView}
        options={[
          { id: "overview", label: "📊 Overview" },
          { id: "survival", label: "🛟 Survival" },
          { id: "file", label: "🗂 Your file" },
          { id: "endings", label: "🚪 Endings" },
        ]} />
      {view === "overview" && (<>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>{me.profile.name} · {me.profile.hometown} · Tier {me.tier} · {me.status.toUpperCase()}{me.center.independent ? " · INDEPENDENT" : ""}</p>
        <p className="mt-1 font-mono text-3xl font-bold">{fmt(snap.me.netWorth)}</p>
        <p className="text-xs" style={{ color: "var(--dim)" }}>net worth · the road to $1B · Season {snap.world.season}, Day {snap.world.seasonDay} of {snap.world.seasonLen}</p>
        <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>{snap.world.moods.climate} Sal reads: {snap.world.moods.sal}.</p>
        <div className="mt-3 space-y-3">
          <Meter label="Local heat (Det. Voss)" value={me.heat} color="var(--amber)" />
          <Meter label="Federal case (Operation Dead Air)" value={me.fedCase} max={130} color="var(--red)" />
          <Meter label="Shared task-force pressure (room)" value={snap.world.fedPressure} color="var(--red)" />
          <Meter label="Stress" value={me.stress} color="#a855f7" />
          <Meter label="Cred" value={me.cred} color="var(--accent)" />
        </div>
        <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>Room pressure is the task force's budget for the whole room — it <b style={{ color: "var(--text)" }}>opens at 8 on Day 1</b>, the operation spinning up, not a standing tax. Quiet days starve it: it bleeds off daily, faster after two quiet days in a row, until an underfunded operation gets handed to a greener agent. Noise feeds it — closes, captures, exposés. Day 1 at 8 and a quiet Day 3 at 0 are the same model working.</p>
      </Card>
      <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <Card>Bank<br /><span className="font-mono text-lg">{fmt(me.balance)}</span></Card>
        <Card>Offshore (seizure-proof)<br /><span className="font-mono text-lg">{fmt(offshoreTotal)}</span></Card>
        <Card>Quota today<br /><span className="font-mono text-lg">{fmt(me.todayEarned)} / {fmt(snap.me.quota)}</span>{snap.me.quota !== snap.me.quotaBase && <><br /><span className="text-[11px]" style={{ color: "var(--dim)" }}>base {fmt(snap.me.quotaBase)} · Sal {snap.world.salMood.kind === "generous" ? "generous −10%" : "sour +5%"}</span></>}</Card>
        <Card>Center<br /><span className="font-mono text-lg">{me.center.stage === 0 ? "—" : `Stage ${me.center.stage}`}</span></Card>
      </div>

      </>)}
      {view === "survival" && (<>
      <SectionTitle>Survival</SectionTitle>
      <Card>
        <div className="flex flex-wrap gap-2">
          <ActBtn kind="lawyerUp" args={{ tier: 1 }} color="var(--surface2)">Lawyer I ($400)</ActBtn>
          <ActBtn kind="lawyerUp" args={{ tier: 2 }} color="var(--surface2)">Lawyer II ($1,500)</ActBtn>
          <ActBtn kind="lawyerUp" args={{ tier: 3 }} color="var(--surface2)">Lawyer III ($5,000)</ActBtn>
          {!me.fixerAccess ? <ActBtn kind="hireFixer" color="var(--surface2)">Hire the fixer ($900)</ActBtn> : <ActBtn kind="useFixer" color="var(--surface2)">Use the fixer (case -18)</ActBtn>}
          <ActBtn kind="shred" color="var(--surface2)">Shred-It</ActBtn>
          <ActBtn kind="lineCheck" color="var(--surface2)">Line sweep check</ActBtn>
        </div>
        {me.fedCase >= 60 && me.status === "free" && (
          <div className="mt-3 rounded-xl p-2" style={{ background: "#3f1d1d" }}>
            <p className="text-sm font-semibold">The van is out there. Running is an option.</p>
            <p className="text-xs" style={{ color: "var(--dim)" }}>Fugitive: bank frozen, offshore open, daily capture risk, fleeing enhancement if they catch you. Couch-surf below to slow the hunt.</p>
            <div className="mt-2"><ActBtn kind="flee" color="#7f1d1d" confirmText="Tap again to RUN">🏃 RUN — become a fugitive</ActBtn></div>
          </div>
        )}
        {me.status === "fugitive" && (
          <div className="mt-3">
            <p className="text-sm font-semibold">You're running. Hide somewhere:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <select aria-label="Couch-surf host" className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={hostId} onChange={(e) => setHostId(Number(e.target.value))}>
                <option value={-1}>The safehouse network {snap.world.safehouse.level < 1 ? "(not funded yet)" : ""}</option>
                {snap.players.filter((p) => p.id !== snap.me.id).map((p) => <option key={p.id} value={p.id}>{p.name}'s couch</option>)}
              </select>
              <ActBtn kind="couchSurf" args={{ hostId }}>Hide there</ActBtn>
              <ActBtn kind="evict" color="var(--surface2)">Kick out my own couch-surfer</ActBtn>
            </div>
            <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>Hosting a fugitive raises the host's federal attention. Currently hosted by: {me.hostedBy === -1 ? "the safehouse" : me.hostedBy ? (snap.players.find((p) => p.id === me.hostedBy)?.name ?? "—") : "nobody — you're exposed"}</p>
          </div>
        )}
        {me.status === "jailed" && <p className="mt-2 text-sm">Inside until Day {me.jailReleaseDay}. The plea deal lives on the Floor screen; your partners can post your $800 bail from there too.</p>}
      </Card>

      </>)}
      {view === "file" && (<>
      <SectionTitle>Active effects</SectionTitle>
      <Card>
        <ul className="space-y-1 text-sm" style={{ color: "var(--dim)" }}>
          <li>Bank perk: {snap.meta.banks.find((b) => b.id === me.profile.bankId)?.perk}</li>
          <li>Lawyer tier: {me.lawyerTier} · Fixer: {me.fixerAccess ? "on retainer" : "none"} · Insurance: {me.hasInsurance ? "in the mutual pool" : "none"}</li>
          <li>Rookie grace: {me.graceDays} {plural(me.graceDays, "day", "days")} of low sting density left</li>
          <li>Difficulty: {me.difficulty}{me.pendingDifficulty ? ` → ${me.pendingDifficulty} at rollover` : ""} · Vex's record: {me.vex.right}/{me.vex.called} tips right</li>
          <li>Lifestyle: {me.lifestyle.length ? me.lifestyle.map((id) => snap.meta.lifestyle.find((l) => l.id === id)?.name ?? id).join(", ") : "nothing the feds can itemize yet"}</li>
          <li>Titles: {me.titles.length ? me.titles.join(", ") : "none earned yet"}</li>
        </ul>
        <div className="mt-2 flex flex-wrap gap-2">
          <ActBtn kind="vexTip" color="var(--surface2)">Ask Vex for today's tip</ActBtn>
          <ActBtn kind="lifeline" args={{ kind: "cousin" }} color="var(--surface2)">Call your cousin ($300, due in 3 days)</ActBtn>
        </div>
      </Card>

      <SectionTitle>Evidence locker — what they hold on you</SectionTitle>
      <Card>
        {me.evidence.length === 0 ? <p className="text-sm" style={{ color: "var(--dim)" }}>The file is thin. Keep it that way.</p> : (
          <ul className="space-y-1 text-sm">{me.evidence.map((e, i) => <li key={i}>🗂 {e}</li>)}</ul>
        )}
        <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>If they knocked today: roughly <b style={{ color: "var(--text)" }}>{fmt(seizureEst)}</b> of reachable bank goes{me.fixerAccess ? " (the fixer's floor math softens it)" : ""}, plus the named lifestyle: {me.lifestyle.length ? me.lifestyle.map((id) => snap.meta.lifestyle.find((l) => l.id === id)?.name ?? id).join(", ") : "nothing yet"}. Offshore is beyond the knock.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ActBtn kind="challengeEvidence" color="var(--surface2)" disabled={me.lawyerTier < 2 || me.evidence.length === 0}>Challenge oldest evidence (Lawyer II+)</ActBtn>
          <ActBtn kind="decoyOp" color="var(--surface2)">Stage a decoy operation ($1,500, once/season)</ActBtn>
        </div>
        {me.subpoenaDay > 0 && (
          <div className="mt-3 rounded-xl p-2" style={{ background: "#3f1d1d" }}>
            <p className="text-sm font-semibold">📜 Grand jury subpoena — served Day {me.subpoenaDay}</p>
            <div className="mt-2 flex gap-2">
              <ActBtn kind="subpoenaChoice" args={{ mode: "comply" }} color="var(--surface2)">Comply</ActBtn>
              <ActBtn kind="subpoenaChoice" args={{ mode: "lawyer" }} color="var(--surface2)">Lawyer up ($300)</ActBtn>
            </div>
          </div>
        )}
      </Card>

      </>)}
      {view === "survival" && (<>
      <SectionTitle>Wind down — tonight's choice</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>Chosen now, lands at rollover. {me.restChoice ? `Tonight: ${me.restChoice === "sleep" ? "real sleep (stress -18)" : me.restChoice === "oil" ? "the oil change you've been dodging (stress +8, weirdly)" : "a long call with Mom"}.` : "Sleep hard, dodge a chore, or call your mother — stress is a sentencing factor here."}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ActBtn kind="restChoice" args={{ choice: "sleep" }} color="var(--surface2)">Sleep</ActBtn>
          <ActBtn kind="restChoice" args={{ choice: "oil" }} color="var(--surface2)">Oil change</ActBtn>
          <ActBtn kind="restChoice" args={{ choice: "mom" }} color="var(--surface2)">Call Mom</ActBtn>
        </div>
      </Card>

      </>)}
      {view === "endings" && (<>
      <SectionTitle>Exits & endings</SectionTitle>
      <Card>
        <p className="text-xs" style={{ color: "var(--dim)" }}>A run deserves an ending shape. The billionaire door opens at $1B net worth; the center can be sold any time it's standing; $50,000 offshore buys the island.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ActBtn kind="endingChoice" args={{ kind: "retire" }} disabled={snap.me.netWorth < 1_000_000_000} confirmText="Tap again to RETIRE CLEAN">Retire Clean ($1B)</ActBtn>
          <ActBtn kind="endingChoice" args={{ kind: "legit" }} disabled={snap.me.netWorth < 1_000_000_000} color="var(--surface2)">Go Legit ($1B)</ActBtn>
          <ActBtn kind="endingChoice" args={{ kind: "keep" }} disabled={snap.me.netWorth < 1_000_000_000} color="var(--surface2)">Keep Going</ActBtn>
          <ActBtn kind="sellCenter" disabled={me.center.stage < 1} color="var(--surface2)" confirmText="Tap again to SELL the center">Sell the center</ActBtn>
          <ActBtn kind="disappear" disabled={offshoreTotal < 50_000} color="#3f1d1d" confirmText="Tap again to DISAPPEAR">Disappear ($50k offshore)</ActBtn>
        </div>
        {me.endedKind && <p className="mt-2 text-sm" style={{ color: "var(--accent)" }}>This run's ending: {me.endedKind}. The plaque wall keeps the receipts.</p>}
      </Card>
      </>)}
    </div>
  );
}

export function NumbersApp() {
  const { snap } = useGame();
  const s = snap.me.state.stats;
  const groups: { title: string; rows: [string, string][] }[] = [
    {
      title: "💰 Money",
      rows: [
        ["Lifetime earned", fmt(s.earned)], ["This season", fmt(snap.me.state.seasonEarned)],
        ["Biggest single bag", fmt(s.biggestBag)], ["Corporate closes", String(s.corpCloses)],
      ],
    },
    {
      title: "📞 Calls & quotas",
      rows: [
        ["Calls won", String(s.callsWon)], ["Calls lost", String(s.callsLost)],
        ["Reports filed against you", String(s.reports)], ["Quotas met (career)", String(snap.me.state.daysMet)],
        ["Days on the floor", String(s.daysPlayed)],
      ],
    },
    {
      title: "🪙 Empire & risk",
      rows: [
        ["Captures", String(snap.me.state.captures)], ["Coins launched", String(s.coinsLaunched)],
        ["Rug pulls", String(s.rugPulls)], ["Player transfers sent", String(s.transfers)],
        ["Boxes shredded", String(s.shreds)],
      ],
    },
  ];
  return (
    <div>
      {groups.map((g) => (
        <div key={g.title}>
          <SectionTitle>{g.title}</SectionTitle>
          <div className="grid grid-cols-2 gap-2">
            {g.rows.map(([k, v]) => (
              <Card key={k}><p className="text-xs" style={{ color: "var(--dim)" }}>{k}</p><p className="font-mono text-xl font-bold">{v}</p></Card>
            ))}
          </div>
        </div>
      ))}
      <p className="mt-3 text-xs" style={{ color: "var(--dim)" }}>Your numbers, nobody else's — the race board on Plaques is where they get compared.</p>
    </div>
  );
}

export function PlaquesApp() {
  const { snap } = useGame();
  const race = [...snap.players].sort((a, b) => b.netWorth - a.netWorth);
  const [view, setView] = useSubView("plaques", "race", ["race", "plaques", "legacy"] as const);
  const [query, setQuery] = useState("");
  const [cap, setCap] = useState(10);
  const needle = query.trim().toLowerCase();
  const plaques = [...snap.world.plaques].reverse()
    .filter((pl) => !needle || `${pl.title} ${pl.holder} ${pl.detail}`.toLowerCase().includes(needle));
  const legacy = [...snap.world.legacyCards].reverse()
    .filter((c) => !needle || `${c.playerName} season ${c.season} ${c.ending}`.toLowerCase().includes(needle));
  return (
    <div>
      <SubNav label="Plaques sections" value={view} onChange={setView}
        options={[
          { id: "race", label: "🏁 The race" },
          { id: "plaques", label: "🏆 Plaques", badge: snap.world.plaques.length },
          { id: "legacy", label: "🃏 Legacy Cards", badge: snap.world.legacyCards.length },
        ]} />
      {view === "race" && (<>
      <SectionTitle>🏁 The billionaire race — live</SectionTitle>
      <div className="space-y-2">
        {race.map((p, i) => (
          <Card key={p.id}>
            <div className="flex items-baseline justify-between">
              <p className="font-semibold">{i + 1}. {p.name} {p.id === snap.me.id && <span style={{ color: "var(--accent)" }}>(you)</span>}</p>
              <span className="font-mono">{fmt(p.netWorth)}</span>
            </div>
            <div className="mt-1"><Meter label="Road to $1B" value={Math.max(0, p.netWorth)} max={1_000_000_000} color="var(--amber)" /></div>
            <p className="text-xs" style={{ color: "var(--dim)" }}>{p.titles.join(" · ") || "No titles yet"} · {p.captures} {plural(p.captures, "capture", "captures")} · {p.status}</p>
          </Card>
        ))}
      </div>

      </>)}
      {view === "plaques" && (<>
      <SectionTitle>MP plaques</SectionTitle>
      {snap.world.plaques.length > 3 && (
        <SearchBox label="Search plaques" value={query}
          onChange={(v) => { setQuery(v); setCap(10); }} placeholder="Search plaques or holders…" />
      )}
      {snap.world.plaques.length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>No plaques yet. First Caught, Last Free, Biggest Bag, The Snitch — glory and shame, engraved.</p>}
      {snap.world.plaques.length > 0 && plaques.length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>No plaques match "{query.trim()}".</p>}
      <div className="space-y-2">
        {plaques.slice(0, cap).map((pl) => (
          <Card key={pl.id}><p className="text-sm">🏆 <b>{pl.title}</b> — {pl.holder}</p><p className="text-xs" style={{ color: "var(--dim)" }}>{pl.detail} · Season {pl.season}</p></Card>
        ))}
      </div>
      <ShowMore shown={Math.min(cap, plaques.length)} total={plaques.length} noun="plaques"
        onMore={() => setCap((n) => n + 10)} />
      </>)}
      {view === "legacy" && (<>
      <SectionTitle>Trophy Wall — Legacy Cards</SectionTitle>
      {snap.world.legacyCards.length > 3 && (
        <SearchBox label="Search legacy cards" value={query}
          onChange={(v) => { setQuery(v); setCap(10); }} placeholder="Search legacy cards…" />
      )}
      {snap.world.legacyCards.length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>The wall fills at each season's awards ceremony.</p>}
      {snap.world.legacyCards.length > 0 && legacy.length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>No legacy cards match "{query.trim()}".</p>}
      <div className="space-y-2">
        {legacy.slice(0, cap).map((c, i) => (
          <Card key={i}><p className="text-sm font-semibold">{c.playerName} — Season {c.season}</p><p className="text-xs" style={{ color: "var(--dim)" }}>Earned {fmt(c.earned)} · biggest bag {fmt(c.biggestBag)} · {c.captures} {plural(c.captures, "capture", "captures")} · ended: {c.ending}</p></Card>
        ))}
      </div>
      <ShowMore shown={Math.min(cap, legacy.length)} total={legacy.length} noun="legacy cards"
        onMore={() => setCap((n) => n + 10)} />
      </>)}
    </div>
  );
}

export function StoreApp() {
  const { snap } = useGame();
  const me = snap.me.state;
  const [view, setView] = useSubView("store", "skills", ["skills", "gear", "lifestyle", "protection"] as const);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const match = (text: string) => !needle || text.toLowerCase().includes(needle);
  // Searching spans every shelf; otherwise one group shows at a time.
  const show = (v: typeof view) => view === v || !!needle;
  const skills = SKILL_DEFS.filter((x) => match(`${x.name} ${x.desc}`));
  const upgrades = UPGRADE_DEFS.filter((x) => match(`${x.name} ${x.desc}`));
  const utils = UTIL_APPS.filter((x) => match(`${x.name} ${x.desc}`));
  const ringtones = RINGTONES.filter((x) => match(`${x.name} ${x.note}`));
  const lifestyle = snap.meta.lifestyle.filter((x) => match(x.name));
  const anyMatch = skills.length + upgrades.length + utils.length + ringtones.length + lifestyle.length > 0
    || match("protection lawyer fixer insurance counsel");
  return (
    <div>
      <SubNav label="Store sections" value={view} onChange={setView}
        options={[
          { id: "skills", label: "🎓 Skills" },
          { id: "gear", label: "📱 Gear & apps" },
          { id: "lifestyle", label: "💎 Lifestyle" },
          { id: "protection", label: "🛡 Protection" },
        ]} />
      <SearchBox label="Search the store" value={query} onChange={setQuery} placeholder="Search skills, gear, lifestyle…" />
      {!needle && (
        <p className="text-sm" style={{ color: "var(--dim)" }}>Skills, gear, and the good life. Everything here is bought with what the floor paid you — and the lifestyle shelf reads out loud on a forfeiture list the day they come.</p>
      )}
      {needle && !anyMatch && (
        <p className="text-sm" style={{ color: "var(--dim)" }}>Nothing in the store matches "{query.trim()}".</p>
      )}

      {show("skills") && skills.length > 0 && (<>
      <SectionTitle>Skill tree — {me.skillPoints} {plural(me.skillPoints, "point", "points")} banked</SectionTitle>
      <p className="-mt-1 text-xs" style={{ color: "var(--dim)" }}>Win calls to earn points. Level costs rise: 1, 2, 3, 4, 5.</p>
      <div className="mt-2 space-y-2">
        {skills.map((s) => {
          const lvl = me.skills[s.id] ?? 0;
          return (
            <Card key={s.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{s.name} <span className="text-xs" style={{ color: "var(--dim)" }}>Lv {lvl}/5 {"●".repeat(lvl)}{"○".repeat(5 - lvl)}</span></p>
                  <p className="text-xs" style={{ color: "var(--dim)" }}>{s.desc}</p>
                </div>
                <ActBtn kind="storeBuySkill" args={{ id: s.id }} disabled={lvl >= 5 || me.skillPoints < lvl + 1}>Train ({lvl + 1} pt{lvl > 0 ? "s" : ""})</ActBtn>
              </div>
            </Card>
          );
        })}
      </div>

      </>)}
      {show("gear") && (upgrades.length > 0 || utils.length > 0) && (<>
      {upgrades.length > 0 && (<>
      <SectionTitle>PhoneCare — handset upgrades</SectionTitle>
      <div className="space-y-2">
        {upgrades.map((u) => {
          const lvl = me.upgrades[u.id] ?? 0;
          const price = Math.round(u.base * (lvl + 1) * (me.profile.bankId === "navyfed" ? 0.9 : 1));
          return (
            <Card key={u.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{u.name} <span className="text-xs" style={{ color: "var(--dim)" }}>Lv {lvl}/5</span></p>
                  <p className="text-xs" style={{ color: "var(--dim)" }}>{u.desc}</p>
                </div>
                <ActBtn kind="storeBuyUpgrade" args={{ id: u.id }} disabled={lvl >= 5}>Upgrade ({fmt(price)})</ActBtn>
              </div>
            </Card>
          );
        })}
      </div>

      </>)}
      {utils.length > 0 && (<>
      <SectionTitle>Utility apps</SectionTitle>
      <div className="space-y-2">
        {utils.map((u) => {
          const owned = me.utils.includes(u.id);
          const seized = me.confiscated.includes(u.id);
          return (
            <Card key={u.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs" style={{ color: "var(--dim)" }}>{u.desc}</p>
                </div>
                {seized ? <span className="text-sm" style={{ color: "var(--red)" }}>In an evidence bag</span> : owned ? (
                  u.id === "voicechanger" ? <ActBtn kind="voiceModToggle" color="var(--surface2)">VoiceMod: {me.voiceModOn ? "ON" : "OFF"}</ActBtn> : <span className="text-sm" style={{ color: "var(--accent)" }}>Installed</span>
                ) : <ActBtn kind="storeBuyUtil" args={{ id: u.id }}>Install ({fmt(u.price)})</ActBtn>}
              </div>
            </Card>
          );
        })}
      </div>

      </>)}
      </>)}
      {show("lifestyle") && (ringtones.length > 0 || lifestyle.length > 0) && (<>
      {ringtones.length > 0 && (<>
      <SectionTitle>Ringtones</SectionTitle>
      <Card>
        <div className="space-y-2">
          {ringtones.map((r) => {
            const owned = me.ringtones.includes(r.id);
            return (
              <div key={r.id} className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{r.name} {me.ringtone === r.id && <span style={{ color: "var(--accent)" }}>· current</span>}</p>
                  <p className="text-xs" style={{ color: "var(--dim)" }}>{r.note}</p>
                </div>
                <ActBtn kind="buyRingtone" args={{ id: r.id }} color="var(--surface2)">{owned ? "Set" : `Buy (${fmt(r.price)})`}</ActBtn>
              </div>
            );
          })}
        </div>
      </Card>

      </>)}
      {lifestyle.length > 0 && (<>
      <SectionTitle>Lifestyle</SectionTitle>
      <div className="space-y-2">
        {lifestyle.map((item) => {
          const owned = me.lifestyle.includes(item.id);
          return (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-xs" style={{ color: "var(--dim)" }}>{fmt(item.price)} · stress -{item.stress} · forfeiture-listed · sells back at 60%</p>
                </div>
                {owned ? <ActBtn kind="sellLifestyle" args={{ itemId: item.id }} color="var(--surface2)">Sell ({fmt(Math.round(item.price * 0.6))})</ActBtn> : <ActBtn kind="buyLifestyle" args={{ itemId: item.id }}>Buy</ActBtn>}
              </div>
            </Card>
          );
        })}
      </div>
      </>)}
      </>)}
      {show("protection") && match("protection lawyer fixer insurance counsel") && (<>
      <SectionTitle>Protection</SectionTitle>
      <Card>
        <div className="flex flex-wrap gap-2">
          <ActBtn kind="lawyerUp" args={{ tier: 3 }} color="var(--surface2)">Top-tier counsel ($5,000)</ActBtn>
          <ActBtn kind="hireFixer" color="var(--surface2)">The fixer ($900)</ActBtn>
          <ActBtn kind="insuranceJoin" color="var(--surface2)" disabled={me.hasInsurance}>Mutual capture insurance</ActBtn>
        </div>
        <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>Pooled retainer logic: the room's insurance pool and safehouse fund live on the Floor screen — institutions scale socially.</p>
      </Card>
      </>)}
    </div>
  );
}

function PrefToggle({ label, k }: { label: string; k: string }) {
  const [on, setOn] = useState(() => localStorage.getItem(k) === "1");
  return (
    <div className="mt-2 flex items-center justify-between gap-3">
      <p className="text-sm">{label}</p>
      <button type="button" role="switch" aria-checked={on} aria-label={label} className="rounded-full px-3 py-1.5 text-sm font-semibold" style={{ background: on ? "var(--accent-dim)" : "var(--surface2)", border: "1px solid var(--border)" }}
        onClick={() => { const v = !on; setOn(v); localStorage.setItem(k, v ? "1" : "0"); window.dispatchEvent(new Event("kevin-prefs")); }}>{on ? "ON" : "OFF"}</button>
    </div>
  );
}

function ExportSave() {
  const { code, token, toast } = useGame();
  const [saveCode, setSaveCode] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <button type="button" disabled={busy} className="mt-2 rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-40" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}
        onClick={async () => {
          setBusy(true);
          try { const r = await api.exportSave({ code, token }); setSaveCode(r.code); }
          catch { toast("Export failed — the room didn't answer."); }
          setBusy(false);
        }}>
        Generate my KEVIN1 code
      </button>
      {saveCode && (
        <div className="mt-2">
          <textarea aria-label="Your KEVIN1 export code" readOnly className="w-full rounded-xl px-3 py-2 font-mono text-[11px]" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", minHeight: 64 }} value={saveCode} onFocus={(e) => e.target.select()} />
          <button type="button" className="mt-1 rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}
            onClick={async () => { try { await navigator.clipboard.writeText(saveCode); toast("KEVIN1 code copied."); } catch { toast("Clipboard blocked — long-press the code to copy it."); } }}>Copy code</button>
        </div>
      )}
    </div>
  );
}

export function SettingsApp() {
  const { snap, currentApp, reportBug, host, leaveRoom, toast, openTutorial } = useGame();
  const me = snap.me.state;
  const [bug, setBug] = useState("");
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState("");
  const [sound, setSound] = useState(() => localStorage.getItem("kevin-mp-sound") !== "off");
  const [tts, setTts] = useState(() => localStorage.getItem("kevin-mp-tts") === "on");
  const [textSize, setTextSize] = useState(() => localStorage.getItem("kevin-mp-ts") ?? "1");
  const [view, setView] = useSubView("settings", "operator", ["operator", "help", "display", "save"] as const);

  const context = [
    `Edition: Multiplayer (server edition)`,
    `Build: ${BUILD_VERSION}`,
    `Room: ${snap.room.code} · Phase: ${snap.room.phase} · Pace: ${snap.room.pace}× · Season length: ${snap.world.seasonLen}`,
    `Player: ${me.profile.name} (id ${snap.me.id}) · Status: ${me.status} · Tier ${me.tier}`,
    `In-game: Day ${snap.world.day} — ${snap.world.dateLabel}, ${snap.world.timeLabel} (Season ${snap.world.season}, day ${snap.world.seasonDay})`,
    `Screen: ${currentApp}`,
    `Device: ${typeof window !== "undefined" ? `${window.innerWidth}×${window.innerHeight}` : "unknown"}`,
  ].join("\n");
  const fullReport = `BUG REPORT — Hello, This Is Kevin\n${context}\n\nWhat happened / what I was doing:\n${bug.trim() || "(not described)"}`;

  const copyReport = async () => {
    try { await navigator.clipboard.writeText(fullReport); setCopied(true); setTimeout(() => setCopied(false), 2500); }
    catch { toast("Clipboard blocked here — long-press the report text to copy it by hand."); }
  };

  return (
    <div>
      <SubNav label="Settings sections" value={view} onChange={setView}
        options={[
          { id: "operator", label: "👤 Operator & room" },
          { id: "help", label: "🎓 Help & game" },
          { id: "display", label: "🔊 Sound & display" },
          { id: "save", label: "🐛 Save & bugs" },
        ]} />
      {view === "operator" && (<>
      <SectionTitle>Operator</SectionTitle>
      <Card>
        <p className="text-sm"><b>{me.profile.name}</b> · {me.profile.gender} · {snap.meta.banks.find((b) => b.id === me.profile.bankId)?.name} · {me.profile.hometown}</p>
        <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>One operator per room. Your single-player life stays in the SP edition — KEVIN1 codes bridge the two at join time.</p>
      </Card>

      <SectionTitle>Room</SectionTitle>
      <Card>
        <p className="font-mono text-sm">Code {snap.room.code} · {snap.room.phase} · pace {snap.room.pace}× · season length {snap.world.seasonLen} days</p>
        {snap.me.isHost && (
          <div className="mt-2 flex flex-wrap gap-2">
            {snap.room.phase === "live" && <button type="button" className="rounded-xl px-3 py-2 text-sm font-medium" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }} onClick={() => void host("pause")}>Pause the world</button>}
            {snap.room.phase === "paused" && <button type="button" className="rounded-xl px-3 py-2 text-sm font-medium" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }} onClick={() => void host("resume")}>Resume the world</button>}
            {snap.players.filter((p) => p.id !== snap.me.id).map((p) => (
              <button key={`host-${p.id}`} type="button" className="rounded-xl px-3 py-2 text-sm font-medium" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }} onClick={() => void host("transfer", p.id)}>Make {p.name.split(" ")[0]} host</button>
            ))}
            {snap.players.filter((p) => p.id !== snap.me.id).map((p) => (
              <button key={p.id} type="button" className="rounded-xl px-3 py-2 text-sm font-medium" style={{ background: "#3f1d1d", border: "1px solid var(--border)" }} onClick={() => void host("remove", p.id)}>Remove {p.name.split(" ")[0]}</button>
            ))}
            <button type="button" className="rounded-xl px-3 py-2 text-sm font-medium" style={{ background: "#3f1d1d", border: "1px solid var(--border)" }} onClick={() => void host("endSeason")}>End the season</button>
          </div>
        )}
        <button type="button" className="mt-3 text-sm" style={{ color: "var(--red)" }} onClick={leaveRoom}>Leave this room (this device)</button>
      </Card>

      </>)}
      {view === "help" && (<>
      <SectionTitle>Help</SectionTitle>
      <Card>
        <p className="text-sm">New here, or rusty? The tutorial walks the phone, the calls, the money, the heat, and the seasons in 7 short steps — skip any time, replay any time.</p>
        <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>{me.tutorialDone ? "You already collected the starter bundle — replays pay in knowledge only." : "Finish it once and the starter bundle lands: $250 + a stocked burner."}</p>
        <div className="mt-2"><button type="button" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }} onClick={openTutorial}>🎓 Open the tutorial</button></div>
      </Card>

      </>)}
      {view === "display" && (<>
      <SectionTitle>Sound & voices</SectionTitle>
      <Card>
        <div className="flex items-center justify-between">
          <p className="text-sm">Sound pack (rings, cha-ching, cell door — synthesized, no files)</p>
          <button type="button" role="switch" aria-checked={sound} aria-label="Sound pack" className="rounded-full px-3 py-1.5 text-sm font-semibold" style={{ background: sound ? "var(--accent-dim)" : "var(--surface2)", border: "1px solid var(--border)" }}
            onClick={() => { const v = !sound; setSound(v); localStorage.setItem("kevin-mp-sound", v ? "on" : "off"); }}>{sound ? "ON" : "OFF"}</button>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm">NPC voices — your device's built-in speech reads persona lines via the Phone app's "Hear them" button. Honestly labeled: these are device voices, not actors.</p>
          <button type="button" role="switch" aria-checked={tts} aria-label="Device NPC voices" className="rounded-full px-3 py-1.5 text-sm font-semibold" style={{ background: tts ? "var(--accent-dim)" : "var(--surface2)", border: "1px solid var(--border)" }}
            onClick={() => { const v = !tts; setTts(v); localStorage.setItem("kevin-mp-tts", v ? "on" : "off"); }}>{tts ? "ON" : "OFF"}</button>
        </div>
      </Card>

      </>)}
      {view === "help" && (<>
      <SectionTitle>Game</SectionTitle>
      <Card>
        <p className="text-sm">Difficulty — <b>{me.difficulty}</b>{me.pendingDifficulty ? ` (→ ${me.pendingDifficulty} at rollover)` : ""}</p>
        <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>Casual: sting density 7% · Standard: 14% with a Day-1 grace · Shark: 20% and smarter marks. Locked mid-day — changes land at rollover so nobody games a sting roll.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(["casual", "standard", "shark"] as const).map((d) => (
            <ActBtn key={d} kind="setDifficulty" args={{ level: d }} color={me.difficulty === d ? "var(--accent-dim)" : "var(--surface2)"}>{d[0]!.toUpperCase() + d.slice(1)}</ActBtn>
          ))}
        </div>
        <p className="mt-3 text-sm">Speedrun clock: this room's world started {new Date(snap.world.startedAtMs).toLocaleDateString("en-US", { month: "short", day: "numeric" })} — Day {snap.world.day} and counting.</p>
      </Card>

      </>)}
      {view === "display" && (<>
      <SectionTitle>Accessibility</SectionTitle>
      <Card>
        <PrefToggle label="Colorblind-safe palette (red → orange, green → blue)" k="kevin-mp-cb" />
        <PrefToggle label="Wide line spacing" k="kevin-mp-ls" />
        <PrefToggle label="Reduce animations" k="kevin-mp-rm" />
        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm">Text size</p>
          <span className="inline-flex gap-1">
            {([["Compact", "0.92"], ["Normal", "1"], ["Large", "1.12"]] as [string, string][]).map(([label, v]) => (
              <button key={v} type="button" aria-pressed={textSize === v} className="rounded-xl px-2 py-1.5 text-sm font-medium" style={{ background: textSize === v ? "var(--accent-dim)" : "var(--surface2)", border: textSize === v ? "1px solid var(--accent)" : "1px solid var(--border)" }}
                onClick={() => { setTextSize(v); localStorage.setItem("kevin-mp-ts", v); window.dispatchEvent(new Event("kevin-prefs")); }}>{label}</button>
            ))}
          </span>
        </div>
        <p className="mt-2 text-[11px]" style={{ color: "var(--dim)" }}>Per-device settings — they live on this phone, not in the room.</p>
      </Card>

      </>)}
      {view === "save" && (<>
      <SectionTitle>Save export — KEVIN1</SectionTitle>
      <Card>
        <p className="text-sm" style={{ color: "var(--dim)" }}>Export this operator as a KEVIN1 code: readable by the single-player edition and by this game's join screen. One redemption per code — the lineage registry burns it on first use.</p>
        <ExportSave />
      </Card>

      <SectionTitle>Report a Bug / Contact the Dev</SectionTitle>
      <Card>
        <p className="text-sm" style={{ color: "var(--dim)" }}>Testing the multiplayer build? File it here — the context below attaches itself, you just describe what happened.</p>
        <label className="mt-3 block text-xs font-semibold uppercase tracking-wide" htmlFor="bug-what" style={{ color: "var(--dim)" }}>What happened? What were you doing?</label>
        <textarea id="bug-what" aria-label="What happened? What were you doing?" className="mt-1 w-full rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)", minHeight: 84 }}
          {...FIELDS.reportBug.report}
          value={bug} onChange={(e) => setBug(e.target.value)} placeholder="e.g. I tapped Call on the Grandma lead and the trust meter never moved…" />
        <p className="mt-2 text-xs font-semibold" style={{ color: "var(--dim)" }}>AUTO-ATTACHED CONTEXT</p>
        <pre className="tile mt-1 whitespace-pre-wrap rounded-xl p-2 font-mono text-[11px]" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}>{fullReport}</pre>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent)", color: "#06251b" }} onClick={() => void copyReport()}>
            {copied ? "✓ Copied" : "📋 Copy report"}
          </button>
          <button type="button" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}
            onClick={async () => { const r = await reportBug(fullReport); setSent(r ? `Delivered to the host (${r.deliveredTo}) — it's in their Messages under Bug Reports.` : "Couldn't deliver — copy the report and DM it instead."); }}>
            Send to Host (in-game)
          </button>
        </div>
        {sent && <p className="mt-2 text-sm" style={{ color: "var(--accent)" }}>{sent}</p>}
        <p className="mt-3 text-sm" style={{ color: "var(--dim)" }}>
          <b style={{ color: "var(--text)" }}>Contact the dev:</b> Instagram DM <b style={{ color: "var(--text)" }}>@mutebabyy_</b> — paste the copied report there. "Send to Host" delivers the report as an in-game message to this room's host player, without leaving the game.
        </p>
      </Card>
      </>)}
    </div>
  );
}

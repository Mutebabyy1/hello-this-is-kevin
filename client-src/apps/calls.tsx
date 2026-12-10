import { memo, useEffect, useRef, useState } from "react";
import { Mic, MicOff, PhoneCall, PhoneOff, Volume2 } from "lucide-react";
import { ActBtn, Card, Meter, SearchBox, SectionTitle, ShowMore, SubNav, fmt, plural, useGame, useSubView } from "../ui";
import { FLAVOR_LINES, RECOVER_LINES } from "../../../server/src/defs";

// One call-log bubble, memoized on VALUES. The log used to live in its own
// nested scroller inside the page scroller — nested overflow regions are a
// first-class iOS compositing-ghost trigger (witnessed: log lines double-
// printing through the whole Silas scroll). The log now flows at natural
// height in the ONE page scroller, and an unchanged bubble never re-renders
// on the 2.5s poll, so nothing repaints it mid-flick.
const LogBubble = memo(function LogBubble(props: { who: string; text: string }) {
  const mine = props.who === "You";
  return (
    <div className={`tile max-w-[85%] rounded-2xl px-3 py-2 text-sm ${mine ? "ml-auto" : ""}`}
      style={{ background: mine ? "var(--accent-dim)" : "var(--surface)", border: "1px solid var(--border)" }}>
      <span className="block text-[11px] font-semibold" style={{ color: "var(--dim)" }}>{props.who}</span>
      {props.text}
    </div>
  );
});

function clockLabel(absMin: number): string {
  const m = 540 + (absMin % 720);
  const h24 = Math.floor(m / 60); const mm = m % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${String(mm).padStart(2, "0")} ${h24 >= 12 ? "PM" : "AM"}`;
}

// One queue card, memoized on VALUES (the Markets/Floor treatment): the
// parent re-renders on every 2.5s poll, but an unchanged lead card must not
// repaint mid-flick. The callback state is passed as a derived label so the
// card only re-renders when its visible state actually changes.
const QueueCard = memo(function QueueCard(props: {
  id: string; name: string; kind: string; hint: string; quick?: string;
  callbackLabel: string | null; callbackState: "late" | "warm" | "early" | null;
}) {
  return (
    <Card style={{ contain: "layout paint" }}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{props.name}</p>
          <p className="text-xs" style={{ color: "var(--accent)" }}>{props.kind}</p>
          <p className="mt-1 text-sm" style={{ color: "var(--dim)" }}>{props.hint}</p>
          {props.callbackLabel ? (
            <p className="mt-1 text-xs font-semibold" style={{ color: props.callbackState === "late" ? "var(--red)" : "var(--amber)" }}>
              ⏰ Asked for {props.callbackLabel}{props.callbackState === "late" ? " — you're late; they'll be cooler" : props.callbackState === "warm" ? " — you're in the window; they pick up warm" : " — inside the window pays +8 trust"}
            </p>
          ) : null}
        </div>
        <ActBtn kind="startCall" args={{ queueId: props.id }}><span className="flex items-center gap-1"><PhoneCall size={14} /> {props.quick ? "Dial" : "Call"}</span></ActBtn>
      </div>
    </Card>
  );
});

export function PhoneApp() {
  const { snap, act, busy } = useGame();
  const me = snap.me.state;
  const cv = snap.me.callView;
  const [text, setText] = useState("");
  const [muted, setMuted] = useState(false);
  const [view, setView] = useSubView("phone", "queue", ["queue", "assist"] as const);
  const [queueQuery, setQueueQuery] = useState("");
  const [queueCap, setQueueCap] = useState(5);
  const filteredQueue = me.queue.filter((q) => {
    const needle = queueQuery.trim().toLowerCase();
    return !needle || `${q.nameOverride ?? q.name} ${q.kind} ${q.hint}`.toLowerCase().includes(needle);
  });
  const [logShown, setLogShown] = useState(30);
  const logEndRef = useRef<HTMLDivElement>(null);
  const prevLogLen = useRef(0);

  // The log flows in the page scroller now (no nested scroller): when a NEW
  // line lands, bring it into view in the outer scroller. Poll re-renders
  // with the same length never scroll anything.
  useEffect(() => {
    const len = cv?.log.length ?? 0;
    if (len > prevLogLen.current && prevLogLen.current > 0) {
      logEndRef.current?.scrollIntoView({ block: "nearest" });
    }
    prevLogLen.current = len;
  }, [cv?.log.length]);

  const speak = (line: string) => {
    try {
      const u = new SpeechSynthesisUtterance(line);
      u.rate = 1.02; u.pitch = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch { /* device voices unavailable */ }
  };

  if (me.status === "jailed" || me.status === "lifer") {
    return <Card><p className="text-sm">No phones where you are — beyond the one you're holding, which the marshals somehow missed. Spectate mode: read the <b>News</b>, trade in <b>Markets</b>, talk in <b>Messages</b>. {me.status === "jailed" ? `Out on Day ${me.jailReleaseDay}.` : "The appeal fund is your only door."}</p></Card>;
  }

  return (
    <div>
      {me.duoInvite && (
        <Card style={{ borderColor: "var(--amber)" }}>
          <p className="text-sm"><b>{me.duoInvite.fromName}</b> wants you riding their call as supervisor for <b>{me.duoInvite.split}%</b> of the close.</p>
          <div className="mt-2 flex gap-2">
            <ActBtn kind="duoRespond" args={{ accept: true }}>Accept — join the call</ActBtn>
            <ActBtn kind="duoRespond" args={{ accept: false }} color="var(--surface2)">Decline</ActBtn>
          </div>
        </Card>
      )}

      {cv ? (
        <div className="mt-2">
          <Card>
            <div className="flex items-baseline justify-between">
              <p className="font-semibold">{cv.name}</p>
              <span className="text-xs" style={{ color: "var(--dim)" }}>{cv.kind}{cv.duoWith ? " · duo call" : ""}</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <Meter label="Trust" value={cv.trust} color="var(--accent)" />
              <Meter label="Suspicion" value={cv.susp} color="var(--red)" />
            </div>
            <p className="mt-1 text-[11px]" style={{ color: "var(--dim)" }}>Close at Trust {cv.winTrust} before Suspicion hits 100. Free-text is judged: polite and on-topic builds trust; profanity ends the call and files a report.</p>
          </Card>

          {cv.log.length > logShown && (
            <button type="button" className="mt-3 w-full rounded-xl px-3 py-2 text-sm font-semibold"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
              onClick={() => setLogShown((n) => n + 30)}>
              Show earlier lines ({cv.log.length - logShown} more)
            </button>
          )}
          <div className="mt-3 space-y-2">
            {cv.log.slice(-logShown).map((l, i) => (
              <LogBubble key={cv.log.length - Math.min(logShown, cv.log.length) + i} who={l.who} text={l.text} />
            ))}
            <div ref={logEndRef} aria-hidden="true" />
          </div>

          <div className="mt-3 space-y-2">
            {cv.choices.map((c, i) => (
              <button key={i} type="button" disabled={busy} className="w-full rounded-xl px-3 py-2 text-left text-sm disabled:opacity-40"
                style={{ background: "var(--surface)", border: i === cv.bestChoice ? "1px solid var(--accent)" : "1px solid var(--border)", color: "var(--text)" }}
                onClick={() => void act("callChoice", { idx: i })}>
                {i === cv.bestChoice ? "◆ " : ""}{c}
              </button>
            ))}
          </div>

          {cv.recoverAvailable && (
            <div className="mt-3 rounded-xl p-3" style={{ background: "#3f1d1d", border: "1px solid var(--red)" }}>
              <p className="text-xs font-bold uppercase tracking-wide" style={{ color: "#fecaca" }}>Suspicion critical — one RECOVER line (once per call)</p>
              <div className="mt-2 space-y-2">
                {RECOVER_LINES.map((l, i) => (
                  <button key={i} type="button" disabled={busy} className="w-full rounded-xl px-3 py-2 text-left text-sm disabled:opacity-40" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
                    onClick={() => void act("recoverLine", { idx: i })}>{l.t}</button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Call flavor">
            {FLAVOR_LINES.map((f) => (
              <button key={f.id} type="button" disabled={busy} className="rounded-full px-3 py-1.5 text-xs disabled:opacity-40" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--dim)" }}
                onClick={() => void act("flavorLine", { id: f.id })}>{f.t}</button>
            ))}
          </div>

          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { void act("callText", { text }); setText(""); } }}>
            <input aria-label="Say it your way" className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
              value={text} onChange={(e) => setText(e.target.value)} placeholder="…or say it your way (judged)" maxLength={400} />
            <button type="submit" disabled={busy} className="rounded-xl px-3 py-2 text-sm font-semibold disabled:opacity-40" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Say it</button>
          </form>

          <div className="mt-3 flex items-center gap-2">
            <button type="button" aria-label={muted ? "Unmute" : "Mute"} className="flex items-center gap-1 rounded-xl px-3 py-2 text-xs" style={{ background: "var(--surface)", border: "1px solid var(--border)" }} onClick={() => setMuted(!muted)}>
              {muted ? <MicOff size={14} /> : <Mic size={14} />} {muted ? "Muted" : "Mute"}
            </button>
            <button type="button" aria-label="Hear them (device voice)" className="flex items-center gap-1 rounded-xl px-3 py-2 text-xs" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              onClick={() => { const last = [...cv.log].reverse().find((l) => l.who !== "You"); if (last && !muted) speak(last.text); }}>
              <Volume2 size={14} /> Hear them
            </button>
            <span className="flex-1" />
            <ActBtn kind="hangUp" color="#3f1d1d"><span className="flex items-center gap-1"><PhoneOff size={14} /> Hang up</span></ActBtn>
          </div>

          <SectionTitle>Mid-call moves</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {snap.players.filter((p) => p.id !== snap.me.id && p.status === "free").map((p) => (
              <ActBtn key={p.id} kind="handoff" args={{ toId: p.id }} color="var(--surface2)">Hand off to {p.name.split(" ")[0]} (“supervisor”)</ActBtn>
            ))}
            {snap.players.filter((p) => p.id !== snap.me.id).map((p) => (
              <span key={`duo-${p.id}`} className="inline-flex gap-1">
                <ActBtn kind="duoInvite" args={{ toId: p.id, split: 30 }} color="var(--surface2)">Invite {p.name.split(" ")[0]} as duo (30%)</ActBtn>
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <SubNav label="Phone sections" value={view} onChange={setView}
            options={[{ id: "queue", label: "📞 Lead queue", badge: me.queue.length }, { id: "assist", label: "🤝 Floor assist" }]} />
          {view === "queue" && (<>
          {me.stats.callsWon + me.stats.callsLost === 0 && (
            <Card style={{ borderColor: "var(--accent)", contain: "layout paint" }}>
              <p className="text-sm"><b>Sal's cold-open:</b> "New operator. Three rules. One — Trust closes, Suspicion kills: watch both meters, not the script. Two — polite free-text works, profanity gets you reported, and the pool is SHARED: burn a mark and they're wary for everybody. Three — the quota climbs 10% a tier but pay climbs 15%, so the ladder leans your way if you climb it clean. First call's free of my commentary. Dial."</p>
            </Card>
          )}
          <p className="text-sm" style={{ color: "var(--dim)" }}>
            {snap.world.weekend ? "Weekend — Sal's floor is closed. Markets, your center, and your life still run." : `${me.queue.length} ${plural(me.queue.length, "lead", "leads")} in today's queue. The pool is shared: a persona on a partner's phone is busy for you too, and one burned by anyone is warier for everyone.`}
          </p>
          {me.queue.length > 3 && (
            <div className="mt-3">
              <SearchBox label="Search queue" value={queueQuery} onChange={setQueueQuery} placeholder="Search the queue by name or type…" />
            </div>
          )}
          <div className="mt-3 space-y-2">
            {filteredQueue.slice(0, queueCap).map((q) => (
              <QueueCard key={q.id} id={q.id} name={q.nameOverride ?? q.name} kind={q.kind} hint={q.hint} quick={q.quick}
                callbackLabel={q.callbackAt ? clockLabel(q.callbackAt) : null}
                callbackState={q.callbackAt ? (snap.world.clockMin > q.callbackAt + 45 ? "late" : snap.world.clockMin >= q.callbackAt - 30 ? "warm" : "early") : null} />
            ))}
            {me.queue.length === 0 && !snap.world.weekend && <Card><p className="text-sm" style={{ color: "var(--dim)" }}>Queue's empty — worked, burned, or blacklisted. New leads land at day rollover; the Basement sells more.</p></Card>}
            {me.queue.length > 0 && queueQuery.trim() && me.queue.every((q) => !`${q.nameOverride ?? q.name} ${q.kind} ${q.hint}`.toLowerCase().includes(queueQuery.trim().toLowerCase())) && (
              <Card><p className="text-sm" style={{ color: "var(--dim)" }}>No leads match "{queueQuery.trim()}".</p></Card>
            )}
          </div>
          <ShowMore shown={Math.min(queueCap, filteredQueue.length)} total={filteredQueue.length} noun="leads"
            onMore={() => setQueueCap((n) => n + 5)} />
          </>)}
          {view === "assist" && (<>
          <SectionTitle>Floor assist</SectionTitle>
          <Card>
            <p className="text-xs" style={{ color: "var(--dim)" }}>Whisper-mentor a partner mid-call (veterans only, 2/day — you have {me.whisperLeft}), or run lookout: burn your next queue slot to soften their next line.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {snap.players.filter((p) => p.id !== snap.me.id).map((p) => (
                <span key={p.id} className="inline-flex gap-1">
                  <ActBtn kind="whisper" args={{ toId: p.id }} color="var(--surface2)">Whisper to {p.name.split(" ")[0]}</ActBtn>
                  <ActBtn kind="lookout" args={{ toId: p.id }} color="var(--surface2)">Lookout for {p.name.split(" ")[0]}</ActBtn>
                </span>
              ))}
              {snap.players.length <= 1 && <span className="text-sm" style={{ color: "var(--dim)" }}>Solo room — assists unlock when partners join.</span>}
            </div>
          </Card>
          </>)}
        </div>
      )}
    </div>
  );
}

function NoteForm({ personaKey, current }: { personaKey: string; current: string }) {
  const { act } = useGame();
  const [text, setText] = useState(current);
  return (
    <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void act("setNote", { personaKey, text }); }}>
      <input aria-label="Pinned note" className="min-w-0 flex-1 rounded-xl px-2 py-1.5 text-xs" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
        value={text} onChange={(e) => setText(e.target.value)} placeholder="Pin a note (e.g. 'asks about his late wife — go slow')" maxLength={140} />
      <button type="submit" className="rounded-xl px-2 py-1.5 text-xs font-semibold" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}>Pin</button>
    </form>
  );
}

export function LeadsApp() {
  const { snap, act } = useGame();
  const me = snap.me.state;
  const [bid, setBid] = useState("");
  const [blacklistKey, setBlacklistKey] = useState(snap.meta.personas[0]?.key ?? "");
  const [introTarget, setIntroTarget] = useState<Record<string, number>>({});
  const [view, setView] = useSubView("leads", "corps", ["corps", "regulars", "blacklist"] as const);
  const [regularQuery, setRegularQuery] = useState("");
  const [regularCap, setRegularCap] = useState(6);
  const [personaQuery, setPersonaQuery] = useState("");
  const personaName = (key: string) => snap.meta.personas.find((p) => p.key === key);
  const regularEntries = Object.entries(me.regulars).filter(([key]) => {
    const needle = regularQuery.trim().toLowerCase();
    if (!needle) return true;
    const p = personaName(key);
    return `${p?.name ?? key} ${p?.label ?? ""} ${p?.vertical ?? ""}`.toLowerCase().includes(needle);
  });
  const personaOptions = snap.meta.personas.filter((p) => {
    const needle = personaQuery.trim().toLowerCase();
    return !needle || `${p.label} ${p.name} ${p.vertical}`.toLowerCase().includes(needle);
  });

  return (
    <div>
      {snap.world.auction && (
        <Card style={{ borderColor: "var(--amber)" }}>
          <p className="font-semibold">🐋 Lead auction — {snap.world.auction.label}</p>
          <p className="text-sm" style={{ color: "var(--dim)" }}>Top bid: {fmt(Math.max(0, ...Object.values(snap.world.auction.bids)))} · closes mid-morning · outbid refunds are instant</p>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (bid) { void act("auctionBid", { amount: Number(bid) }); setBid(""); } }}>
            <input aria-label="Auction bid" type="number" min={1} className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }} value={bid} onChange={(e) => setBid(e.target.value)} placeholder="Your bid" />
            <button type="submit" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>Bid</button>
          </form>
        </Card>
      )}

      <SubNav label="Leads sections" value={view} onChange={setView}
        options={[
          { id: "corps", label: "🏢 Corporate marks" },
          { id: "regulars", label: "⭐ Your regulars", badge: Object.keys(me.regulars).length },
          { id: "blacklist", label: "🚫 Blacklist", badge: snap.world.blacklist.length },
        ]} />
      {view === "corps" && (<>
      <SectionTitle>Corporate marks — shared targets</SectionTitle>
      <p className="-mt-1 text-xs" style={{ color: "var(--dim)" }}>Three stages across days: Gatekeeper → Insider → Decision-Maker. Every hit hardens the company for ALL four operators and dips its stock — short it first if you're smart. Closes pay $8,500–$16,000 scaled by stage and tier.</p>
      <div className="mt-2 space-y-2">
        {snap.meta.corps.map((corp) => {
          const cs = snap.world.corps[corp.id];
          return (
            <Card key={corp.id}>
              <div className="flex items-baseline justify-between">
                <p className="font-semibold">{corp.name}</p>
                <span className="font-mono text-xs" style={{ color: "var(--dim)" }}>{corp.stockSym} {fmt(snap.world.market[corp.stockSym]?.price ?? 0)}</span>
              </div>
              <div className="mt-2"><Meter label={`Shared security${cs && cs.hardenedDays > 0 ? " (hardened)" : ""}`} value={cs?.security ?? 0} color="var(--amber)" /></div>
              <div className="mt-2 flex flex-wrap gap-2">
                {corp.stages.map((s, i) => (
                  <ActBtn key={s} kind="corpStart" args={{ corpId: corp.id, stage: i }} color="var(--surface2)">{s}</ActBtn>
                ))}
              </div>
              {cs?.flipped ? (
                <p className="mt-2 text-xs font-semibold" style={{ color: "var(--accent)" }}>🕵️ Their insider works for the floor now — security hardens at half speed, forever.</p>
              ) : me.stance[`flipready:${corp.id}`] ? (
                <div className="mt-2">
                  <ActBtn kind="corpFlip" args={{ corpId: corp.id }}>Flip their insider — $2,000 bribe</ActBtn>
                  <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>Your stage-3 close scared somebody inside. Pay them and {corp.name}'s security hardens at half speed from now on.</p>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>

      </>)}
      {view === "regulars" && (<>
      <SectionTitle>Your regulars</SectionTitle>
      {Object.keys(me.regulars).length === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>No regulars yet. Close a persona and they remember you — across days, and they'll greet you by what you took last time.</p>}
      {Object.keys(me.regulars).length > 3 && (
        <SearchBox label="Search regulars" value={regularQuery}
          onChange={(v) => { setRegularQuery(v); setRegularCap(6); }} placeholder="Search regulars by name or type…" />
      )}
      {Object.keys(me.regulars).length > 0 && regularEntries.length === 0 && (
        <p className="text-sm" style={{ color: "var(--dim)" }}>No regulars match "{regularQuery.trim()}".</p>
      )}
      <div className="space-y-2">
        {regularEntries.slice(0, regularCap).map(([key, reg]) => {
          const p = personaName(key);
          return (
            <Card key={key}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{p?.name ?? key} <span className="text-xs font-normal" style={{ color: "var(--dim)" }}>{p?.label} · {p?.vertical}</span></p>
                  <p className="text-xs" style={{ color: "var(--dim)" }}>{reg.closes} {plural(reg.closes, "close", "closes")} · last worked Day {reg.lastDay} · feels: {snap.world.moods.personas[key] ?? "steady"}</p>
                  <div className="mt-1 w-40"><Meter label="Their trust in you" value={reg.trust} color="var(--accent)" /></div>
                  {reg.trust < 15 && <p className="mt-1 text-xs font-semibold" style={{ color: "var(--red)" }}>⚠ Flip risk: burned regulars talk — to family, to the floor, to anyone with a badge.</p>}
                  {me.notes[key] ? <p className="mt-1 text-xs" style={{ color: "var(--amber)" }}>📌 {me.notes[key]}</p> : null}
                  <NoteForm personaKey={key} current={me.notes[key] ?? ""} />
                </div>
              </div>
              {reg.trust >= 40 && snap.players.length > 1 && (
                <div className="mt-2 flex gap-2">
                  <select aria-label={`Introduce ${p?.name ?? key} to`} className="rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
                    value={introTarget[key] ?? snap.players.find((x) => x.id !== snap.me.id)?.id ?? ""} onChange={(e) => setIntroTarget({ ...introTarget, [key]: Number(e.target.value) })}>
                    {snap.players.filter((x) => x.id !== snap.me.id).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                  <ActBtn kind="introduce" args={{ personaKey: key, toId: introTarget[key] ?? snap.players.find((x) => x.id !== snap.me.id)?.id }}>Introduce</ActBtn>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <ShowMore shown={Math.min(regularCap, regularEntries.length)} total={regularEntries.length} noun="regulars"
        onMore={() => setRegularCap((n) => n + 6)} />
      </>)}
      {view === "blacklist" && (<>
      <SectionTitle>Shared blacklist — sting protection</SectionTitle>
      <Card>
        {snap.world.blacklist.length === 0 ? <p className="text-sm" style={{ color: "var(--dim)" }}>Empty. Log a sting number here and it's dead for the whole room.</p> :
          <ul className="space-y-1 text-sm">{snap.world.blacklist.map((b, i) => <li key={i}>🚫 {b.label} — logged by {b.by}</li>)}</ul>}
        <div className="mt-3">
          <SearchBox label="Search personas" value={personaQuery} onChange={setPersonaQuery} placeholder="Search all personas by name or type…" />
        </div>
        <div className="flex gap-2">
          <select aria-label="Persona to blacklist" className="min-w-0 flex-1 rounded-xl px-2 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
            value={personaOptions.some((p) => p.key === blacklistKey) ? blacklistKey : (personaOptions[0]?.key ?? "")}
            onChange={(e) => setBlacklistKey(e.target.value)}>
            {personaOptions.slice(0, 40).map((p) => <option key={p.key} value={p.key}>{p.label} — {p.name}</option>)}
          </select>
          <ActBtn kind="blacklistAdd"
            args={{ personaKey: personaOptions.some((p) => p.key === blacklistKey) ? blacklistKey : (personaOptions[0]?.key ?? "") }}
            color="#3f1d1d" disabled={personaOptions.length === 0}>Blacklist</ActBtn>
        </div>
        <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>
          {personaOptions.length === 0
            ? `No personas match "${personaQuery.trim()}".`
            : `Showing ${Math.min(40, personaOptions.length)} of ${personaOptions.length} ${plural(personaOptions.length, "persona", "personas")}${personaOptions.length > 40 ? " — search to narrow it down" : ""}.`}
        </p>
      </Card>
      </>)}
    </div>
  );
}

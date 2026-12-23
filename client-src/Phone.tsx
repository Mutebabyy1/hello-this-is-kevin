import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
Building2, Contact, Gauge, Globe2, Hash, Home, Landmark, Lock,
MessageSquare, Newspaper, Phone as PhoneIcon, Play, Pause, Settings as SettingsIcon,
ShoppingBag, TrendingUp, Trophy, Users,
} from "lucide-react";
import { api } from "./api";
import type { Session } from "./Lobby";
import { GameCtx, SearchBox, fmt, fmtPrice, plural, type GameCtxValue } from "./ui";
import type { Snap } from "./snap";
import { PhoneApp, LeadsApp } from "./apps/calls";
import { MessagesApp } from "./apps/chat";
import { BankApp, MarketsApp, OffshoreApp } from "./apps/money";
import { BasementApp, EmpireApp, FloorApp, NewsApp, NumbersApp, PlaquesApp, SettingsApp, StatsApp, StoreApp } from "./apps/world";

export interface AppDef { id: string; name: string; icon: typeof PhoneIcon; color: string; render: () => React.ReactNode }

const APPS: AppDef[] = [
  { id: "phone", name: "Phone", icon: PhoneIcon, color: "#22c55e", render: () => <PhoneApp /> },
  { id: "messages", name: "Messages", icon: MessageSquare, color: "#3b82f6", render: () => <MessagesApp /> },
  { id: "bank", name: "Bank", icon: Landmark, color: "#0ea5e9", render: () => <BankApp /> },
  { id: "markets", name: "Markets", icon: TrendingUp, color: "#a855f7", render: () => <MarketsApp /> },
  { id: "news", name: "News", icon: Newspaper, color: "#eab308", render: () => <NewsApp /> },
  { id: "floor", name: "Floor", icon: Users, color: "#f97316", render: () => <FloorApp /> },
  { id: "leads", name: "Leads", icon: Contact, color: "#14b8a6", render: () => <LeadsApp /> },
  { id: "empire", name: "Empire", icon: Building2, color: "#eab308", render: () => <EmpireApp /> },
  { id: "offshore", name: "Offshore", icon: Globe2, color: "#06b6d4", render: () => <OffshoreApp /> },
  { id: "basement", name: "Basement", icon: Lock, color: "#71717a", render: () => <BasementApp /> },
  { id: "stats", name: "Stats", icon: Gauge, color: "#34d399", render: () => <StatsApp /> },
  { id: "numbers", name: "My Numbers", icon: Hash, color: "#94a3b8", render: () => <NumbersApp /> },
  { id: "plaques", name: "Plaques", icon: Trophy, color: "#f59e0b", render: () => <PlaquesApp /> },
  { id: "store", name: "Store", icon: ShoppingBag, color: "#ec4899", render: () => <StoreApp /> },
  { id: "settings", name: "Settings", icon: SettingsIcon, color: "#a1a1aa", render: () => <SettingsApp /> },
];
const CORE = APPS.slice(0, 8);
const EXTRA = APPS.slice(8);

export function Phone({ session, onLeave, onTutorial }: { session: Session; onLeave: () => void; onTutorial?: () => void }) {
  const qc = useQueryClient();
  const [app, setApp] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [toastMsg, setToastMsg] = useState("");
  const [catchupSeen, setCatchupSeen] = useState(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // SP accessibility + widget prefs (per-device, localStorage; Settings writes them)
  const [prefs, setPrefs] = useState(() => ({
    widget: localStorage.getItem("kevin-mp-widget") ?? "balance",
    cb: localStorage.getItem("kevin-mp-cb") === "1",
    ts: Number(localStorage.getItem("kevin-mp-ts") ?? 1),
    ls: localStorage.getItem("kevin-mp-ls") === "1",
    rm: localStorage.getItem("kevin-mp-rm") === "1",
  }));
  useEffect(() => {
    const read = () => setPrefs({
      widget: localStorage.getItem("kevin-mp-widget") ?? "balance",
      cb: localStorage.getItem("kevin-mp-cb") === "1",
      ts: Number(localStorage.getItem("kevin-mp-ts") ?? 1),
      ls: localStorage.getItem("kevin-mp-ls") === "1",
      rm: localStorage.getItem("kevin-mp-rm") === "1",
    });
    window.addEventListener("kevin-prefs", read);
    return () => window.removeEventListener("kevin-prefs", read);
  }, []);

  // Static metadata (banks/personas/scripts) is most of the poll payload
  // and never changes within a build: fetch it once, then tell the server
  // we have it so every later poll omits it. A reload refetches it fresh.
  const metaRef = useRef<{ version: string; meta: Snap["meta"] } | null>(null);
  const stateQ = useQuery({
    queryKey: ["state", session.code],
    queryFn: async () => {
      const r = await api.getState({
        code: session.code, token: session.token,
        haveMetaVersion: metaRef.current?.version,
      });
      const raw = r.snap as Snap & { meta: Snap["meta"] | null; metaVersion?: string };
      if (raw.meta && raw.metaVersion) metaRef.current = { version: raw.metaVersion, meta: raw.meta };
      return { snap: { ...raw, meta: raw.meta ?? metaRef.current?.meta } as Snap };
    },
    refetchInterval: 2500,
  });
  const snap = stateQ.data?.snap as Snap | undefined;

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 4200);
  }, []);

  const invalidate = useCallback(() => { void qc.invalidateQueries({ queryKey: ["state", session.code] }); }, [qc, session.code]);

  const actMut = useMutation({
    mutationFn: async (v: { kind: string; args?: Record<string, unknown> }) => await api.act({ code: session.code, token: session.token, kind: v.kind, args: v.args ?? {} }),
    onSuccess: (r) => { toast(r.note); invalidate(); },
    onError: (e) => toast(e instanceof Error ? e.message : "That didn't work."),
  });
  // Double-tap guard: an identical action already in flight is not sent
  // twice (a rapid second tap on a call line used to advance the next
  // beat with a line the player never picked). Different actions, and
  // repeats after the first lands, go through normally.
  const inFlight = useRef(new Map<string, Promise<void>>());
  const coalesce = useCallback((key: string, run: () => Promise<void>): Promise<void> => {
    const existing = inFlight.current.get(key);
    if (existing) return existing;
    const p = run().finally(() => { inFlight.current.delete(key); });
    inFlight.current.set(key, p);
    return p;
  }, []);
  const act = useCallback(async (kind: string, args?: Record<string, unknown>) => {
    await coalesce(`act:${kind}:${JSON.stringify(args ?? {})}`, async () => { await actMut.mutateAsync({ kind, args }).catch(() => undefined); });
  }, [actMut, coalesce]);

  const chatMut = useMutation({
    mutationFn: async (v: { thread: string; body: string }) => await api.sendChat({ code: session.code, token: session.token, thread: v.thread, body: v.body }),
    onSuccess: () => invalidate(),
    onError: (e) => toast(e instanceof Error ? e.message : "Message failed."),
  });
  const sendChat = useCallback(async (thread: string, body: string) => {
    await coalesce(`chat:${thread}:${body}`, async () => { await chatMut.mutateAsync({ thread, body }).catch(() => undefined); });
  }, [chatMut, coalesce]);
  const reactMsgMut = useMutation({
    mutationFn: async (v: { messageId: number; emoji: string }) => await api.reactMessage({ code: session.code, token: session.token, messageId: v.messageId, emoji: v.emoji }),
    onSuccess: () => invalidate(),
  });
  const reactMessage = useCallback(async (messageId: number, emoji: string) => {
    await coalesce(`reactMsg:${messageId}:${emoji}`, async () => { await reactMsgMut.mutateAsync({ messageId, emoji }).catch(() => undefined); });
  }, [reactMsgMut, coalesce]);
  const reactEvtMut = useMutation({
    mutationFn: async (v: { eventId: number; emoji: string }) => await api.reactEvent({ code: session.code, token: session.token, eventId: v.eventId, emoji: v.emoji }),
    onSuccess: () => invalidate(),
  });
  const reactEvent = useCallback(async (eventId: number, emoji: string) => {
    await coalesce(`reactEvt:${eventId}:${emoji}`, async () => { await reactEvtMut.mutateAsync({ eventId, emoji }).catch(() => undefined); });
  }, [reactEvtMut, coalesce]);
  const hostMut2 = useMutation({
    mutationFn: async (v: { action: "start" | "pause" | "resume" | "remove" | "endSeason" | "transfer"; targetId?: number }) => await api.hostControl({ code: session.code, token: session.token, action: v.action, targetId: v.targetId }),
    onSuccess: (r) => { toast(r.note); invalidate(); },
    onError: (e) => toast(e instanceof Error ? e.message : "Host action failed."),
  });
  const host = useCallback(async (action: "start" | "pause" | "resume" | "remove" | "endSeason" | "transfer", targetId?: number) => {
    await coalesce(`host:${action}:${targetId ?? ""}`, async () => { await hostMut2.mutateAsync({ action, targetId }).catch(() => undefined); });
  }, [hostMut2, coalesce]);
  const bugMut = useMutation({
    mutationFn: async (report: string) => await api.reportBug({ code: session.code, token: session.token, report }),
  });
  const reportBug = useCallback(async (report: string) => {
    try { const r = await bugMut.mutateAsync(report); return { deliveredTo: r.deliveredTo }; } catch { return null; }
  }, [bugMut]);

  const ctxValue = useMemo<GameCtxValue>(() => ({
    snap: snap as Snap, code: session.code, token: session.token, act, sendChat, reactMessage, reactEvent, host, reportBug, busy: actMut.isPending,
    openApp: (id: string) => setApp(id), leaveRoom: onLeave, openTutorial: onTutorial ?? (() => {}),
    // Bug reports name the screen the player is actually standing on — the
    // app's display name, not its internal id, and never a stale screen.
    currentApp: APPS.find((a) => a.id === app)?.name ?? (snap?.room.phase === "lobby" ? "Room lobby" : "Home screen"), toast,
  }), [snap, session.code, session.token, act, sendChat, reactMessage, reactEvent, host, reportBug, actMut.isPending, app, toast, onLeave, onTutorial]);

  // unread badges (per-device, stored locally)
  const [seenChat, setSeenChat] = useState(() => Number(localStorage.getItem(`kevin-mp-chat-${session.code}`) ?? 0));
  const [seenNews, setSeenNews] = useState(() => Number(localStorage.getItem(`kevin-mp-news-${session.code}`) ?? 0));
  useEffect(() => {
    if (!snap) return;
    if (app === "messages") { const mx = Math.max(0, ...snap.chat.map((c) => c.seq)); setSeenChat(mx); localStorage.setItem(`kevin-mp-chat-${session.code}`, String(mx)); }
    if (app === "news") { const mx = Math.max(0, ...snap.news.map((n) => n.seq)); setSeenNews(mx); localStorage.setItem(`kevin-mp-news-${session.code}`, String(mx)); }
  }, [app, snap, session.code]);

  const touchX = useRef<number | null>(null);
  const pages = 3; // 0 core, 1 extras, 2 library

  if (stateQ.isPending || !snap) {
    return <div className="flex min-h-[60vh] items-center justify-center text-sm" style={{ color: "var(--dim)" }}>Connecting to the floor…</div>;
  }
  // A transient poll failure must not throw a player out of a game they
  // can already see: the error screen is only for having no snapshot at
  // all. With a snapshot, the 2.5s poll keeps retrying underneath and
  // the next good answer quietly replaces the stale one.
  if (stateQ.error && !snap) {
    return (
      <div className="mx-auto max-w-[430px] px-4 pt-16 text-center">
        <p className="text-base font-semibold">Connection lost</p>
        <p className="mt-2 text-sm" style={{ color: "var(--dim)" }}>{stateQ.error instanceof Error ? stateQ.error.message : "The room didn't answer."}</p>
        <button type="button" className="mt-4 rounded-xl px-4 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", color: "var(--text)", border: "1px solid var(--border)" }} onClick={() => void stateQ.refetch()}>Retry</button>
        <button type="button" className="mt-2 block mx-auto rounded-xl px-4 py-2 text-sm" style={{ color: "var(--dim)" }} onClick={onLeave}>Leave room</button>
      </div>
    );
  }

  const me = snap.me.state;
  const inLobby = snap.room.phase === "lobby";
  const activeApp = APPS.find((a) => a.id === app);
  const chatBadge = snap.chat.filter((c) => c.seq > seenChat && c.senderId !== snap.me.id).length;
  const newsBadge = snap.news.filter((n) => n.seq > seenNews).length;
  const showCatchup = snap.catchup.length > 0 && snap.catchup[snap.catchup.length - 1]!.seq > catchupSeen;

  return (
    <GameCtx.Provider value={ctxValue}>
      <div className={`mx-auto flex min-h-dvh w-full max-w-[430px] flex-col ${prefs.rm ? "reduce-motion" : ""} ${prefs.ls ? "ls-wide" : ""}`} style={{ background: "var(--teal)", zoom: prefs.ts !== 1 ? prefs.ts : undefined, ...(prefs.cb ? { "--red": "#f97316", "--accent": "#38bdf8" } as React.CSSProperties : {}) }}>
        {/* status bar */}
        <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-3 font-mono text-[11px]" style={{ color: "var(--text)" }}>
          <span className="whitespace-nowrap">{snap.world.timeLabel}</span>
          <span className="min-w-0 flex-1 truncate text-center">{snap.world.dateLabel} · {snap.world.weather.icon} {snap.world.weather.label}</span>
          <span className="whitespace-nowrap" style={{ color: snap.world.fedPressure >= 70 ? "var(--red)" : "var(--dim)" }}>FEDS {snap.world.fedPressure}%</span>
        </div>
        {snap.room.phase === "paused" && <div className="px-4 py-1 text-center text-xs font-semibold" style={{ background: "var(--amber)", color: "#1a1205" }}>WORLD PAUSED BY HOST — the clock is frozen</div>}
        {me.status !== "free" && (
          <div className="px-4 py-1 text-center text-xs font-semibold" style={{ background: "var(--red)", color: "#fff" }}>
            {me.status === "jailed" ? `IN FEDERAL HOLDING — out on Day ${me.jailReleaseDay}. Spectate mode: News, Markets, Messages.` : me.status === "lifer" ? "SERVING LIFE — the room can fund your appeal ($25,000)." : "FUGITIVE — bank frozen. Couch-surf or safehouse from Stats."}
          </div>
        )}
        {snap.world.huddle && snap.world.huddle.untilMin > snap.world.clockMin && (
          <div className="px-4 py-1 text-center text-xs font-semibold" style={{ background: "#7c2d12", color: "#fed7aa" }}>🚨 HUDDLE ACTIVE — {snap.world.huddle.reason} (group chat is the war room)</div>
        )}

        <div className="flex-1 overflow-hidden">
          {inLobby ? (
            <WaitingRoom snap={snap} session={session} onLeave={onLeave} />
          ) : activeApp ? (
            <div data-app-scroll className="flat-scroll h-full overflow-y-auto px-3 pt-2" style={{ paddingBottom: "max(7rem, calc(env(safe-area-inset-bottom) + 5.5rem))" }}>
              <div className="mb-2 flex items-center gap-2">
                <activeApp.icon size={20} color={activeApp.color} />
                <h2 className="text-lg font-bold">{activeApp.name}</h2>
              </div>
              {activeApp.render()}
            </div>
          ) : (
            <div className="flex h-full flex-col px-3 pb-2 pt-1"
              onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
              onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
                if (dx < -48) setPage((p) => Math.min(pages - 1, p + 1));
                else if (dx > 48) setPage((p) => Math.max(0, p - 1));
                touchX.current = null;
              }}>
              {/* widget — main stat cycles balance → clock → market (tap the mode label) */}
              <div className="rounded-2xl p-3" style={{ background: "#0a1618", border: "1px solid var(--border)" }}>
                <button type="button" className="w-full text-left" onClick={() => setApp("stats")} aria-label="Open Stats">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono">
                      {prefs.widget === "clock" ? snap.world.timeLabel : prefs.widget === "market"
                        ? (() => { const top = Object.values(snap.world.market).filter((x) => x.open > 0).sort((x, y) => Math.abs(y.price / y.open - 1) - Math.abs(x.price / x.open - 1))[0]; return top ? `${top.sym} ${fmtPrice(top.price)}` : fmt(me.balance); })()
                        : fmt(me.balance)}
                    </span>
                    <span className="text-xs" style={{ color: "var(--dim)" }}>Net {fmt(snap.me.netWorth)} · Road to $1B</span>
                  </div>
                  <div className="mt-1 flex justify-between text-xs" style={{ color: "var(--dim)" }}>
                    <span>Day {snap.world.day} · Season {snap.world.season} · Tier {me.tier}</span>
                    <span>Quota {fmt(me.todayEarned)}/{fmt(snap.me.quota)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-xs" style={{ color: "var(--dim)" }}>
                    <span>Heat {Math.round(me.heat)} · Case {Math.round(me.fedCase)}</span>
                    <span>{snap.players.filter((p) => p.online).length}/{snap.players.length} {plural(snap.players.length, "operator", "operators")} online</span>
                  </div>
                </button>
                <button type="button" className="mt-1 text-[11px] font-medium" style={{ color: "var(--dim)" }} aria-label="Change widget main stat"
                  onClick={() => { const order = ["balance", "clock", "market"]; const next = order[(order.indexOf(prefs.widget) + 1) % order.length]!; localStorage.setItem("kevin-mp-widget", next); window.dispatchEvent(new Event("kevin-prefs")); }}>
                  widget shows: {prefs.widget} — tap to change
                </button>
              </div>

              {/* SP morning recap: yesterday, on the floor */}
              {me.lastRecap && (
                <div className="mt-3 rounded-2xl p-3" style={{ background: "#0c1d1f", border: "1px solid var(--border)" }}>
                  <p className="text-xs font-bold uppercase tracking-wide" style={{ color: "var(--dim)" }}>Yesterday, on the floor</p>
                  <p className="mt-1 text-sm">Earned {fmt(me.lastRecap.earned)} across {me.lastRecap.calls} {plural(me.lastRecap.calls, "call", "calls")} · heat ended at {me.lastRecap.heatDelta} · top market move: {me.lastRecap.marketMove}</p>
                </div>
              )}

              <div className="mt-3 flex-1">
                {page === 0 && <AppGrid apps={CORE} snap={snap} badges={{ messages: chatBadge, news: newsBadge }} onOpen={setApp} />}
                {page === 1 && <AppGrid apps={EXTRA} snap={snap} badges={{}} onOpen={setApp} />}
                {page === 2 && <AppLibrary snap={snap} badges={{ messages: chatBadge, news: newsBadge }} onOpen={setApp} />}
              </div>

              {/* page dots */}
              <div className="flex items-center justify-center gap-2 pb-1 pt-2">
                {[0, 1, 2].map((i) => (
                  <button key={i} type="button" aria-label={i === 2 ? "Open App Library page" : `Home page ${i + 1}`}
                    className="flex h-8 w-8 items-center justify-center" onClick={() => setPage(i)}>
                    <span className="block rounded-full" style={{ width: i === page ? 10 : 7, height: i === page ? 10 : 7, background: i === 2 ? "var(--amber)" : i === page ? "var(--text)" : "var(--dim)" }} />
                  </button>
                ))}
              </div>
              <p className="pb-1 text-center text-[11px]" style={{ color: "var(--dim)" }}>Swipe for more apps · gold dot is the App Library</p>
            </div>
          )}
        </div>

        {/* HOME bar */}
        <div className="px-4 pb-5 pt-1" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
          <button type="button" aria-label="Home"
            className="mx-auto flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold"
            style={{ background: "#0a1416", border: "1px solid var(--border)", color: "var(--text)" }}
            onClick={() => { setApp(null); setPage(0); }}>
            <Home size={16} /> HOME
          </button>
        </div>

        {toastMsg && (
          <div className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit max-w-[92vw] rounded-full px-4 py-2 text-sm font-medium" style={{ background: "var(--surface2)", border: "1px solid var(--accent)", color: "var(--text)" }} role="status">
            {toastMsg}
          </div>
        )}

        {showCatchup && !inLobby && (
          <div className="fixed inset-0 z-40 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.55)" }}>
            <div className="flat-scroll max-h-[70vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <h3 className="text-base font-bold">While you were gone…</h3>
              <p className="text-xs" style={{ color: "var(--dim)" }}>The world kept moving. Here's what touched your name and your money.</p>
              <ul className="mt-3 space-y-2">
                {snap.catchup.slice(0, 15).map((c) => (
                  <li key={c.seq} className="rounded-xl p-2 text-sm" style={{ background: "var(--surface2)" }}>
                    <span className="block text-[11px] font-mono" style={{ color: "var(--dim)" }}>{c.label}</span>{c.text}
                  </li>
                ))}
              </ul>
              {snap.catchup.length > 15 && (
                <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>…and {snap.catchup.length - 15} more {plural(snap.catchup.length - 15, "item", "items")} on the News wire.</p>
              )}
              <button type="button" className="mt-4 w-full rounded-xl px-4 py-2 font-semibold" style={{ background: "var(--accent)", color: "#06251b" }}
                onClick={() => setCatchupSeen(snap.catchup[snap.catchup.length - 1]!.seq)}>
                Back to the floor
              </button>
            </div>
          </div>
        )}
      </div>
    </GameCtx.Provider>
  );
}

function AppGrid({ apps, badges, onOpen }: { apps: AppDef[]; snap: Snap; badges: Record<string, number>; onOpen: (id: string) => void }) {
  return (
    <div className="grid grid-cols-4 gap-3">
      {apps.map((a) => (
        <button key={a.id} type="button" aria-label={a.name} className="flex flex-col items-center gap-1" onClick={() => onOpen(a.id)}>
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            <a.icon size={26} color={a.color} />
            {(badges[a.id] ?? 0) > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold" style={{ background: "var(--red)", color: "#fff" }}>{badges[a.id]}</span>
            )}
          </span>
          <span className="text-[11px] font-medium" style={{ color: "var(--text)" }}>{a.name}</span>
        </button>
      ))}
    </div>
  );
}

function AppLibrary({ snap, badges, onOpen }: { snap: Snap; badges: Record<string, number>; onOpen: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const groups: { title: string; ids: string[] }[] = [
    { title: "Money", ids: ["bank", "offshore", "markets", "store"] },
    { title: "Work", ids: ["phone", "leads", "floor", "empire"] },
    { title: "Intel", ids: ["news", "stats", "numbers", "plaques", "basement"] },
    { title: "Comms & Core", ids: ["messages", "settings"] },
  ];
  return (
    <div className="flat-scroll max-h-full overflow-y-auto pr-1" style={{ paddingBottom: "max(5rem, calc(env(safe-area-inset-bottom) + 3.5rem))" }}>
      <h3 className="mb-2 text-base font-bold">App Library</h3>
      <SearchBox label="Search apps" value={query} onChange={setQuery} placeholder="Search apps…" />
      {groups.filter((g) => !q || g.ids.some((id) => APPS.find((x) => x.id === id)!.name.toLowerCase().includes(q))).map((g) => (
        <div key={g.title} className="mb-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--dim)" }}>{g.title}</p>
          <div className="overflow-hidden rounded-2xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            {g.ids.filter((id) => !q || APPS.find((x) => x.id === id)!.name.toLowerCase().includes(q)).map((id, i) => {
              const a = APPS.find((x) => x.id === id)!;
              return (
                <button key={id} type="button" className="flex w-full items-center gap-3 px-3 py-2.5 text-left" style={{ borderTop: i === 0 ? "none" : "1px solid var(--border)" }} onClick={() => onOpen(id)}>
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg" style={{ background: "var(--surface2)" }}><a.icon size={19} color={a.color} /></span>
                  <span className="flex-1 text-sm font-medium">{a.name}</span>
                  {(badges[id] ?? 0) > 0 && <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "var(--red)", color: "#fff" }}>{badges[id]}</span>}
                  {id === "empire" && snap.me.state.center.stage > 0 && <span className="text-xs" style={{ color: "var(--dim)" }}>Stage {snap.me.state.center.stage}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function WaitingRoom({ snap, session, onLeave }: { snap: Snap; session: Session; onLeave: () => void }) {
  const qc = useQueryClient();
  const hostMut = useMutation({
    mutationFn: async (action: "start" | "pause" | "resume" | "remove" | "endSeason" | "transfer") => await api.hostControl({ code: session.code, token: session.token, action }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ["state", session.code] }); },
  });
  return (
    <div className="flat-scroll h-full overflow-y-auto px-4 pt-3" style={{ paddingBottom: "max(7rem, calc(env(safe-area-inset-bottom) + 5.5rem))" }}>
      <p className="text-center text-sm" style={{ color: "var(--dim)" }}>Room code — share it with up to 3 more operators</p>
      <p className="mt-1 text-center font-mono text-4xl font-bold tracking-[0.3em]">{snap.room.code}</p>
      <div className="mt-5 space-y-2">
        {snap.players.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-2xl p-3" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold" style={{ background: "var(--accent-dim)", color: "var(--text)" }}>{p.name.slice(0, 1)}</span>
            <div className="flex-1">
              <p className="text-sm font-semibold">{p.name} {p.isHost && <span style={{ color: "var(--amber)" }}>· HOST</span>}</p>
              <p className="text-xs" style={{ color: "var(--dim)" }}>{p.hometown}</p>
            </div>
            <span className="text-xs" style={{ color: p.online ? "var(--accent)" : "var(--dim)" }}>{p.online ? "online" : "away"}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-xs" style={{ color: "var(--dim)" }}>
        Season length: {snap.world.seasonLen} days · pace {snap.room.pace}× · the world starts when the host says go. Solo is fine too — the NPC floor fills the room.
      </p>
      {snap.me.isHost ? (
        <button type="button" className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 font-bold disabled:opacity-40" style={{ background: "var(--accent)", color: "#06251b" }}
          disabled={hostMut.isPending} onClick={() => hostMut.mutate("start")}>
          <Play size={18} /> Start Season 1
        </button>
      ) : (
        <p className="mt-4 text-center text-sm" style={{ color: "var(--dim)" }}>Waiting for the host to start the season…</p>
      )}
      <button type="button" className="mx-auto mt-4 block text-sm" style={{ color: "var(--dim)" }} onClick={onLeave}>Leave room</button>
      <span className="hidden"><Pause size={1} /></span>
    </div>
  );
}

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Send } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { Card, SearchBox, ShowMore, SubNav, plural, useGame, useSubView } from "../ui";
import type { Actions } from "../../../server/src/actions";
import type { ChatMsg } from "../snap";

const FIELDS = actionFields<typeof Actions>();

const REACTIONS = ["🔥", "😂", "👀", "💰", "🐀", "❤️"];

interface ThreadDef { key: string; name: string; sub: string; group: "core" | "operators" | "coworkers" }

// Thread-list row, memoized on VALUES: the list re-renders on every 2.5s
// poll, but a row whose last message hasn't changed must not repaint.
const ThreadRow = memo(function ThreadRow(props: { threadKey: string; name: string; preview: string; count: number; onOpen: (key: string) => void }) {
  return (
    <button type="button" className="tile w-full text-left" onClick={() => props.onOpen(props.threadKey)} aria-label={`Open thread ${props.name}`}>
      <Card style={{ contain: "layout paint" }}>
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-semibold">{props.name}</p>
          <span className="text-[11px]" style={{ color: "var(--dim)" }}>{props.count} {plural(props.count, "message", "messages")}</span>
        </div>
        <p className="truncate text-sm" style={{ color: "var(--dim)" }}>{props.preview}</p>
      </Card>
    </button>
  );
});

// The Notices board, memoized on VALUES (the ChatBubble linesKey pattern):
// it is the tallest block in the thread list and it was still inline in
// MessagesApp — repainted on every 2.5s poll even when nothing new had
// posted, which is the mid-flick double-print setup the Season-2 tape still
// showed in the Messages thread list. Unchanged board = no repaint; the
// tile is paint-contained.
const NoticeBoard = memo(function NoticeBoard(props: { name: string; sub: string; count: number; linesKey: string }) {
  const lines = useMemo(() => {
    try { return JSON.parse(props.linesKey) as { id: number; senderName: string; body: string }[]; } catch { return [] as { id: number; senderName: string; body: string }[]; }
  }, [props.linesKey]);
  return (
    <div className="tile rounded-2xl p-3" style={{ background: "var(--surface)", border: "1px dashed var(--border)" }}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-semibold">📌 {props.name} <span className="text-[11px] font-normal" style={{ color: "var(--dim)" }}>· notice board — not a conversation</span></p>
        <span className="text-[11px]" style={{ color: "var(--dim)" }}>{props.count} posted</span>
      </div>
      {props.count === 0 && <p className="text-sm" style={{ color: "var(--dim)" }}>{props.sub} — nothing posted yet.</p>}
      <div className="mt-1 space-y-1">
        {lines.map((m) => <p key={m.id} className="text-xs" style={{ color: "var(--dim)" }}><b style={{ color: "var(--text)" }}>{m.senderName}:</b> {m.body}</p>)}
      </div>
    </div>
  );
});

// One message bubble, memoized on VALUES. The thread view used to live in
// its own nested scroller inside the page scroller — nested overflow
// regions are a first-class iOS compositing-ghost trigger (witnessed:
// thread lines double-printing mid-scroll). The thread now flows at
// natural height in the ONE page scroller, and an unchanged bubble never
// re-renders on the poll.
const ChatBubble = memo(function ChatBubble(props: {
  id: number; senderName: string; body: string; mine: boolean; reactionsKey: string;
  showReactions: boolean; onToggle: (id: number) => void; onReact: (id: number, emoji: string) => void;
}) {
  const reactions = useMemo(() => {
    try { return JSON.parse(props.reactionsKey) as Record<string, string[]>; } catch { return {} as Record<string, string[]>; }
  }, [props.reactionsKey]);
  return (
    <div>
      <button type="button" className={`tile block max-w-[85%] rounded-2xl px-3 py-2 text-left text-sm ${props.mine ? "ml-auto" : ""}`}
        style={{ background: props.mine ? "var(--accent-dim)" : "var(--surface)", border: "1px solid var(--border)" }}
        onClick={() => props.onToggle(props.id)} aria-label={`Message from ${props.senderName}. Tap for reactions`}>
        <span className="block text-[11px] font-semibold" style={{ color: "var(--dim)" }}>{props.senderName}</span>
        {props.body}
        {Object.entries(reactions).length > 0 && (
          <span className="mt-1 block text-xs">{Object.entries(reactions).map(([e, names]) => `${e} ${names.length}`).join("  ")}</span>
        )}
      </button>
      {props.showReactions && (
        <div className={`mt-1 flex gap-1 ${props.mine ? "justify-end" : ""}`}>
          {REACTIONS.map((e) => (
            <button key={e} type="button" aria-label={`React ${e}`} className="rounded-full px-2 py-1 text-base" style={{ background: "var(--surface2)", border: "1px solid var(--border)" }}
              onClick={() => props.onReact(props.id, e)}>{e}</button>
          ))}
        </div>
      )}
    </div>
  );
});

export function MessagesApp() {
  const { snap, sendChat, reactMessage } = useGame();
  const meId = snap.me.id;
  const [open, setOpen] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [view, setView] = useSubView("messages", "core", ["core", "operators", "coworkers"] as const);
  const [threadQuery, setThreadQuery] = useState("");
  const [threadCap, setThreadCap] = useState(8);
  const [msgQuery, setMsgQuery] = useState("");
  const [msgShown, setMsgShown] = useState(30);
  const [reactFor, setReactFor] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const lastLen = useRef(0);
  const openThread = useCallback((key: string) => { setOpen(key); setMsgQuery(""); setMsgShown(30); }, []);
  const toggleReact = useCallback((id: number) => setReactFor((prev) => (prev === id ? null : id)), []);
  const doReact = useCallback((id: number, emoji: string) => { void reactMessage(id, emoji); setReactFor(null); }, [reactMessage]);

  const threads = useMemo<ThreadDef[]>(() => {
    const list: ThreadDef[] = [
      { key: "group", name: "Floor Group Chat", sub: "All four operators + Sal", group: "core" },
      { key: `sal:${meId}`, name: "Salvatore 'Sal' Romano", sub: "The boss. Mind the quota law.", group: "core" },
      { key: `mom:${meId}`, name: "Mom", sub: "She worries. Texting her back lowers stress.", group: "core" },
    ];
    for (const p of snap.players) {
      if (p.id === meId) continue;
      list.push({ key: `dm:${Math.min(meId, p.id)}:${Math.max(meId, p.id)}`, name: p.name, sub: `Operator · Tier ${p.tier} · ${p.status}`, group: "operators" });
    }
    for (const c of snap.meta.coworkers) {
      list.push({ key: `npc:${meId}:${c.id}`, name: c.name, sub: `${c.trait}`, group: "coworkers" });
    }
    list.push({ key: `sys:${meId}`, name: "Notices", sub: "Margin Desk, Parole Desk, burners", group: "core" });
    if (snap.me.isHost) list.push({ key: `bug:${meId}`, name: "Bug Reports", sub: "Tester reports sent to the host", group: "core" });
    return list;
  }, [snap, meId]);

  const byThread = useMemo(() => {
    const map = new Map<string, ChatMsg[]>();
    for (const m of snap.chat) { const arr = map.get(m.thread) ?? []; arr.push(m); map.set(m.thread, arr); }
    return map;
  }, [snap.chat]);

  // The thread flows in the page scroller now (no nested scroller): when a
  // thread opens or a NEW message lands, bring the end of the thread (and
  // the composer under it) into view in the outer scroller.
  useEffect(() => {
    if (!open) { lastLen.current = 0; return; }
    const len = (byThread.get(open) ?? []).length;
    if (len !== lastLen.current) { endRef.current?.scrollIntoView({ block: "end" }); lastLen.current = len; }
  }, [open, byThread]);

  if (!open) {
    const needle = threadQuery.trim().toLowerCase();
    const visible = threads.filter((t) => {
      if (needle) {
        const last = (byThread.get(t.key) ?? []).slice(-1)[0];
        return `${t.name} ${t.sub} ${last?.body ?? ""}`.toLowerCase().includes(needle);
      }
      return t.group === view;
    });
    return (
      <div>
        <SearchBox label="Search conversations" value={threadQuery}
          onChange={(v) => { setThreadQuery(v); setThreadCap(8); }} placeholder="Search conversations…" />
        {!needle && (
          <SubNav label="Message groups" value={view} onChange={setView}
            options={[
              { id: "core", label: "⭐ Core" },
              { id: "operators", label: "🧑 Operators", badge: threads.filter((t) => t.group === "operators").length },
              { id: "coworkers", label: "🧑‍🤝‍🧑 Coworkers", badge: threads.filter((t) => t.group === "coworkers").length },
            ]} />
        )}
        {visible.length === 0 && (
          <p className="text-sm" style={{ color: "var(--dim)" }}>
            {needle ? `No conversations match "${threadQuery.trim()}".`
              : view === "operators" ? "Solo room — operator DMs appear when partners join."
              : "Nothing here yet."}
          </p>
        )}
        <div className="space-y-2">
        {visible.slice(0, threadCap).map((t) => {
          const msgs = byThread.get(t.key) ?? [];
          const last = msgs[msgs.length - 1];
          const isSys = t.key.startsWith("sys:");
          if (isSys) {
            // Notices is a bulletin board, not a conversation — render it as
            // one (dashed, labeled, not tappable) so it never reads as a
            // thread that refuses to open.
            return (
              <NoticeBoard key={t.key} name={t.name} sub={t.sub} count={msgs.length}
                linesKey={JSON.stringify(msgs.slice(-4).map((m) => ({ id: m.id, senderName: m.senderName, body: m.body })))} />
            );
          }
          return (
            <ThreadRow key={t.key} threadKey={t.key} name={t.name} count={msgs.length}
              preview={last ? `${last.senderName}: ${last.body}` : t.sub} onOpen={openThread} />
          );
        })}
        </div>
        <ShowMore shown={Math.min(threadCap, visible.length)} total={visible.length} noun="conversations"
          onMore={() => setThreadCap((n) => n + 8)} />
      </div>
    );
  }

  const def = threads.find((t) => t.key === open);
  const allMsgs = byThread.get(open) ?? [];
  const msgNeedle = msgQuery.trim().toLowerCase();
  const matched = msgNeedle
    ? allMsgs.filter((m) => `${m.senderName} ${m.body}`.toLowerCase().includes(msgNeedle))
    : allMsgs;
  const msgs = matched.slice(-msgShown);
  return (
    <div>
      <button type="button" className="mb-2 text-sm" style={{ color: "var(--accent)" }} onClick={() => setOpen(null)}>← All threads</button>
      <p className="font-semibold">{def?.name}</p>
      <p className="text-xs" style={{ color: "var(--dim)" }}>{def?.sub} · Free-text to NPCs is judged and remembered, same as calls.</p>
      {allMsgs.length > 8 && (
        <div className="mt-3">
          <SearchBox label="Search this conversation" value={msgQuery}
            onChange={(v) => { setMsgQuery(v); setMsgShown(30); }} placeholder="Search this conversation…" />
        </div>
      )}
      {matched.length > msgs.length && (
        <button type="button" className="mt-3 w-full rounded-xl px-3 py-2 text-sm font-semibold"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
          onClick={() => setMsgShown((n) => n + 30)}>
          Show earlier messages ({matched.length - msgs.length} more)
        </button>
      )}
      <div className="mt-3 space-y-2">
        {msgs.map((m) => (
          <ChatBubble key={m.id} id={m.id} senderName={m.senderName} body={m.body} mine={m.senderId === meId}
            reactionsKey={JSON.stringify(m.reactions)} showReactions={reactFor === m.id}
            onToggle={toggleReact} onReact={doReact} />
        ))}
        {msgs.length === 0 && (
          <p className="text-sm" style={{ color: "var(--dim)" }}>
            {msgNeedle ? `No messages match "${msgQuery.trim()}".` : "Nothing here yet. Say the first thing."}
          </p>
        )}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { void sendChat(open, draft.trim()); setDraft(""); } }}>
        <input aria-label="Message text" className="flex-1 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
          {...FIELDS.sendChat.body}
          value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message…" />
        <button type="submit" aria-label="Send message" className="rounded-xl px-3 py-2" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}><Send size={16} /></button>
      </form>
      <div ref={endRef} aria-hidden="true" />
    </div>
  );
}

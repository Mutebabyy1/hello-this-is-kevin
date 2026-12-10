import { createContext, memo, useCallback, useContext, useState, type CSSProperties, type ReactNode } from "react";
import type { Snap } from "./snap";

export interface GameCtxValue {
  snap: Snap;
  code: string;
  token: string;
  act: (kind: string, args?: Record<string, unknown>) => Promise<void>;
  sendChat: (thread: string, body: string) => Promise<void>;
  reactMessage: (messageId: number, emoji: string) => Promise<void>;
  reactEvent: (eventId: number, emoji: string) => Promise<void>;
  host: (action: "start" | "pause" | "resume" | "remove" | "endSeason" | "transfer", targetId?: number) => Promise<void>;
  reportBug: (report: string) => Promise<{ deliveredTo: string } | null>;
  busy: boolean;
  openApp: (id: string) => void;
  leaveRoom: () => void;
  openTutorial: () => void;
  currentApp: string;
  toast: (msg: string) => void;
}

export const GameCtx = createContext<GameCtxValue | null>(null);
export function useGame(): GameCtxValue {
  const v = useContext(GameCtx);
  if (!v) throw new Error("useGame outside phone");
  return v;
}

export const fmt = (n: number) => (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
// Market prices: whole-dollar rounding made real prices lie (DogeMoon $0.42
// printed as $0, KevinCoin $3.85 as $4). Sub-$10 prices keep their cents.
export const fmtPrice = (n: number) => {
  if (Math.abs(n) >= 10 || n === 0) return fmt(n);
  return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: Math.abs(n) < 1 ? 4 : 2 });
};
export const BUILD_VERSION = "MP-1.4.0";

// "1 call" / "2 calls" — never "1 calls" or "2 point(s)".
export const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

// --- Organization kit (Dec 10 pass: no endless scrolling) -----------------
// Every phone app splits into labeled sub-views, one group on screen at a
// time. The chosen sub-view is remembered for the session (sessionStorage),
// so leaving an app and coming back lands where you left off, while a fresh
// session starts on each app's most-used group.
export function useSubView<T extends string>(appKey: string, fallback: T, valid: readonly T[]): [T, (v: T) => void] {
  const storeKey = `kevin-subview:${appKey}`;
  const [view, setView] = useState<T>(() => {
    try {
      const saved = sessionStorage.getItem(storeKey);
      return saved && (valid as readonly string[]).includes(saved) ? (saved as T) : fallback;
    } catch { return fallback; }
  });
  const set = useCallback((v: T) => {
    setView(v);
    try { sessionStorage.setItem(storeKey, v); } catch { /* storage blocked */ }
    // A new group starts at its top, not wherever the last group was scrolled.
    document.querySelector("[data-app-scroll]")?.scrollTo({ top: 0 });
  }, [storeKey]);
  return [view, set];
}

// Sticky chip bar: the way between an app's groups stays reachable without
// scrolling back to the top. Solid background, no blur, no shadow — the
// flat-scroll rendering law still holds inside the scroller.
export function SubNav<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly { id: T; label: string; badge?: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="sticky top-0 z-10 -mx-3 mb-3 px-3 pb-2 pt-1" style={{ background: "var(--teal)" }}>
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} type="button" role="tab" aria-selected={value === o.id}
            className="rounded-full px-3 py-1.5 text-xs font-semibold"
            style={{
              background: value === o.id ? "var(--accent-dim)" : "var(--surface)",
              border: value === o.id ? "1px solid var(--accent)" : "1px solid var(--border)",
              color: "var(--text)",
            }}
            onClick={() => onChange(o.id)}>
            {o.label}{(o.badge ?? 0) > 0 ? ` · ${o.badge}` : ""}
          </button>
        ))}
      </div>
    </div>
  );
}

export function SearchBox({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <div className="mb-3 flex gap-2">
      <input aria-label={label} type="search" value={value} placeholder={placeholder}
        className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm"
        style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}
        onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" aria-label={`Clear ${label.toLowerCase()}`}
          className="rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--dim)" }}
          onClick={() => onChange("")}>Clear</button>
      )}
    </div>
  );
}

// Long lists render a capped window; the rest is one tap away instead of
// fifty cards of scroll (and fifty cards of repaint on every poll).
export function ShowMore({ shown, total, onMore, noun }: {
  shown: number; total: number; onMore: () => void; noun: string;
}) {
  if (shown >= total) return null;
  return (
    <button type="button" className="mt-3 w-full rounded-xl px-3 py-2 text-sm font-semibold"
      style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
      onClick={onMore}>
      Show more {noun} ({total - shown} more)
    </button>
  );
}
export const fmtQty = (n: number) => (n < 1 ? n.toFixed(4) : n < 100 ? n.toFixed(2) : Math.round(n).toLocaleString("en-US"));

export function Meter({ label, value, color, max = 100 }: { label: string; value: number; color: string; max?: number }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="flex justify-between text-xs" style={{ color: "var(--dim)" }}>
        <span>{label}</span>
        <span className="font-mono" style={{ color: "var(--text)" }}>{Math.round(value)}{max === 100 ? "" : `/${max}`}</span>
      </div>
      <div className="mt-1 h-2 rounded-full" style={{ background: "var(--border)" }}>
        <div className="h-2 rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div className="rounded-2xl p-3" style={{ background: "var(--surface)", border: "1px solid var(--border)", ...style }}>
      {children}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="mt-5 mb-2 text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--dim)" }}>{children}</h3>;
}

// Memoized on VALUES: ActBtn sits inside nearly every list row in the game,
// and the 2.5s state poll re-renders every screen. A button whose kind/args/
// label are unchanged must not re-render (and repaint) mid-flick — the iOS
// double-print ghost. Inline args objects are compared by JSON, and plain
// text labels by value; element children fall back to identity.
export const ActBtn = memo(function ActBtn({ kind, args, children, color, confirmText, disabled, style }: {
  kind: string; args?: Record<string, unknown>; children: ReactNode;
  color?: string; confirmText?: string; disabled?: boolean; style?: CSSProperties;
}) {
  const { act, busy } = useGame();
  const [armed, setArmed] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled || busy}
      style={{ background: armed ? "var(--red)" : (color ?? "var(--accent-dim)"), color: "var(--text)", border: "1px solid var(--border)", ...style }}
      className="rounded-xl px-3 py-2 text-sm font-medium disabled:opacity-40"
      onClick={() => {
        if (confirmText && !armed) { setArmed(true); setTimeout(() => setArmed(false), 3500); return; }
        setArmed(false);
        void act(kind, args);
      }}
    >
      {armed ? confirmText : children}
    </button>
  );
}, (prev, next) =>
  prev.kind === next.kind && prev.color === next.color && prev.disabled === next.disabled &&
  prev.confirmText === next.confirmText && prev.style === next.style &&
  JSON.stringify(prev.args ?? null) === JSON.stringify(next.args ?? null) &&
  prev.children === next.children);

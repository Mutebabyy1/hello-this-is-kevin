import { createContext, memo, useContext, useState, type CSSProperties, type ReactNode } from "react";
import type { Snap } from "./snap";

export interface GameCtxValue {
  snap: Snap;
  code: string;
  token: string;
  act: (kind: string, args?: Record<string, unknown>) => Promise<void>;
  sendChat: (thread: string, body: string) => Promise<void>;
  reactMessage: (messageId: number, emoji: string) => Promise<void>;
  reactEvent: (eventId: number, emoji: string) => Promise<void>;
  host: (action: "start" | "pause" | "resume" | "remove" | "endSeason", targetId?: number) => Promise<void>;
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

export const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
// Market prices: whole-dollar rounding made real prices lie (DogeMoon $0.42
// printed as $0, KevinCoin $3.85 as $4). Sub-$10 prices keep their cents.
export const fmtPrice = (n: number) => {
  if (Math.abs(n) >= 10 || n === 0) return fmt(n);
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: n < 1 ? 4 : 2 });
};
export const BUILD_VERSION = "MP-1.2.0";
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

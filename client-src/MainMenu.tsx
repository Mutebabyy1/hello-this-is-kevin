import { useState } from "react";
import { ChevronDown, ChevronUp, GraduationCap, Phone as PhoneIcon, Play, Sparkles, Users } from "lucide-react";
import { BUILD_VERSION, plural } from "./ui";
import { UPDATES, loadSeenUpdates, markUpdateSeen } from "./whatsnew";

// Main menu — the first thing every player sees (MP-1.2.0). The phone only
// opens after a choice here: Continue back into your operator, head to the
// lobby to create/join, or run the optional tutorial. What's New (Dec 10)
// previews updates the player has not opened yet; an opened update is marked
// seen and vanishes from the list on the next visit — no museum of old
// patch notes.
export function MainMenu({ hasSession, savedCount, onContinue, onPlay, onTutorial }: {
  hasSession: boolean;
  savedCount: number;
  onContinue: () => void;
  onPlay: () => void;
  onTutorial: () => void;
}) {
  const btn = "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left";
  // Snapshot the unseen list once per menu visit: opening an update marks it
  // seen in storage immediately, but it stays readable until you leave —
  // then it is gone for good.
  const [unseen] = useState(() => {
    const seen = new Set(loadSeenUpdates());
    return UPDATES.filter((u) => !seen.has(u.id));
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const [readIds, setReadIds] = useState<ReadonlySet<string>>(new Set());

  const toggleUpdate = (id: string) => {
    if (openId === id) { setOpenId(null); return; }
    setOpenId(id);
    markUpdateSeen(id);
    setReadIds((prev) => new Set(prev).add(id));
  };

  return (
    <div className="mx-auto w-full max-w-[430px] px-4 pt-10" style={{ paddingBottom: "max(7rem, calc(env(safe-area-inset-bottom) + 5.5rem))" }}>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "var(--accent-dim)" }}>
          <PhoneIcon size={24} color="var(--accent)" />
        </div>
        <div>
          <h1 className="text-xl font-bold leading-tight">Hello, This Is Kevin</h1>
          <p className="text-sm" style={{ color: "var(--dim)" }}>Sal's floor is open. Pick how you clock in.</p>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {hasSession && (
          <button type="button" className={btn} style={{ background: "var(--accent)", color: "var(--on-accent)" }} onClick={onContinue}>
            <Play size={22} />
            <span>
              <span className="block text-base font-bold">Continue</span>
              <span className="block text-xs font-medium opacity-80">Back to your operator's phone, right where you left it.</span>
            </span>
          </button>
        )}
        <button type="button" className={btn} style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border)" }} onClick={onPlay}>
          <Users size={22} color="var(--accent)" />
          <span>
            <span className="block text-base font-bold">New Operator / Join a Room</span>
            <span className="block text-xs" style={{ color: "var(--dim)" }}>
              Create a room, join with a code{savedCount > 0 ? ", or pick up one of your saved worlds" : ""} — solo or up to 4 operators.
            </span>
          </span>
        </button>
        <button type="button" className={btn} style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border)" }} onClick={onTutorial}>
          <GraduationCap size={22} color="var(--accent)" />
          <span>
            <span className="block text-base font-bold">Tutorial</span>
            <span className="block text-xs" style={{ color: "var(--dim)" }}>
              Optional · 7 short steps · skip any time. Finish it once for the starter bundle: $250 + a stocked burner.
            </span>
          </span>
        </button>
      </div>

      {unseen.length > 0 && (
        <section aria-label="What's New" className="mt-8">
          <div className="flex items-center gap-2">
            <Sparkles size={16} color="var(--amber)" />
            <h2 className="text-sm font-bold uppercase tracking-wide">What's New</h2>
            {unseen.length - readIds.size > 0 && (
              <span className="rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: "var(--amber)", color: "#1a1205" }}>
                {unseen.length - readIds.size} new
              </span>
            )}
          </div>
          <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>
            {unseen.length - readIds.size > 0
              ? `${unseen.length - readIds.size} ${plural(unseen.length - readIds.size, "update", "updates")} you haven't opened. Read one and it leaves the list — seen updates vanish.`
              : "All caught up — read updates vanish from this list on your next visit."}
          </p>
          <div className="mt-3 space-y-2">
            {unseen.map((u) => {
              const open = openId === u.id;
              const read = readIds.has(u.id);
              return (
                <div key={u.id} className="rounded-2xl" style={{ background: "var(--surface)", border: "1px solid var(--border)", opacity: read && !open ? 0.65 : 1 }}>
                  <button type="button" aria-expanded={open} aria-label={`What's New: ${u.title}`}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left" onClick={() => toggleUpdate(u.id)}>
                    <span className="flex-1">
                      <span className="block text-sm font-bold">{u.title}</span>
                      <span className="block text-xs" style={{ color: "var(--dim)" }}>{u.date}{read ? " · read — gone next visit" : ""}</span>
                    </span>
                    {open ? <ChevronUp size={18} color="var(--dim)" /> : <ChevronDown size={18} color="var(--dim)" />}
                  </button>
                  {open && <p className="px-4 pb-4 text-sm leading-relaxed" style={{ color: "var(--text)" }}>{u.summary}</p>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <p className="mt-8 text-center text-xs" style={{ color: "var(--dim)" }}>
        One rule worth knowing before anything else: your operator lives in THIS browser. Always come back in the same one.
      </p>
      <p className="mt-2 text-center text-xs" style={{ color: "var(--dim)" }}>Build {BUILD_VERSION}</p>
    </div>
  );
}

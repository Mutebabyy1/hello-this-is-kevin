import { GraduationCap, Phone as PhoneIcon, Play, Users } from "lucide-react";
import { BUILD_VERSION } from "./ui";

// Main menu — the first thing every player sees (MP-1.2.0). The phone only
// opens after a choice here: Continue back into your operator, head to the
// lobby to create/join, or run the optional tutorial.
export function MainMenu({ hasSession, savedCount, onContinue, onPlay, onTutorial }: {
  hasSession: boolean;
  savedCount: number;
  onContinue: () => void;
  onPlay: () => void;
  onTutorial: () => void;
}) {
  const btn = "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left";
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
          <button type="button" className={btn} style={{ background: "var(--accent)", color: "#06251b" }} onClick={onContinue}>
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

      <p className="mt-8 text-center text-xs" style={{ color: "var(--dim)" }}>
        One rule worth knowing before anything else: your operator lives in THIS browser. Always come back in the same one.
      </p>
      <p className="mt-2 text-center text-xs" style={{ color: "var(--dim)" }}>Build {BUILD_VERSION}</p>
    </div>
  );
}

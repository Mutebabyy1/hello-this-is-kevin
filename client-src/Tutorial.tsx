import { useState } from "react";
import {
Building2, Contact, Gauge, Globe2, Hash, Landmark, Lock, MessageSquare,
Newspaper, Phone as PhoneIcon, Settings as SettingsIcon, ShoppingBag,
TrendingUp, Trophy, Users, X,
} from "lucide-react";

// The optional tutorial (MP-1.2.0). Seven steps, in the spec's order. It is
// NEVER forced: the Skip control sits on every step, skipping costs nothing,
// and the only prize is at the finish line — a one-time starter bundle
// ($250 + a stocked burner) the server grants once per operator. The
// completion call lives in App (onFinish) so finishing before you have an
// operator still pays out on the first operator this browser plays.

interface Step {
  title: string;
  spot: string; // the real UI element this step points at
  body: string[];
}

const STEPS: Step[] = [
  {
    title: "The job",
    spot: "The whole game — this phone is the call center",
    body: [
      "You work Sal's floor, running phone scams out of a fake phone. Marks answer, you work the script, and closed calls pay real money into your Bank.",
      "The long game: climb tiers, grow your net worth toward $1B, and build toward running your OWN center. The short game: Operation Dead Air — the federal investigation — is always listening. Get too hot and the season ends in handcuffs.",
    ],
  },
  {
    title: "Your phone",
    spot: "Home screen — every app below is real and tappable",
    body: [
      "Everything lives in this phone. The grid below is your actual home screen — each app does one job, and the tutorial's next steps walk the important ones.",
      "Swipe sideways on the home screen for the rest: Offshore, Basement, Stats, My Numbers, Plaques, Store and Settings live on the next page, and the App Library (the gold dot) lists everything in one place.",
    ],
  },
  {
    title: "Working a call",
    spot: "Phone app → pick a mark from the queue → work the script",
    body: [
      "The Phone app holds your queue of marks — each with a hint about who they are and what they might pay. Pick one to dial. The Leads app is the bigger game: corporate marks, your regulars, and the shared blacklist.",
      "A call is a conversation with a meter: pick lines to build TRUST and keep SUSPICION down. Cross the trust line and the mark pays. Let suspicion boil over and they hang up — or worse, they were a sting, or the journalist writing the exposé.",
    ],
  },
  {
    title: "The money",
    spot: "Bank app — and the fee board below is the real one",
    body: [
      "Closed calls pay into your Bank balance. Moving money is where the game takes its cut — these are the actual rates, printed once so nobody can say they weren't:",
      "Laundry chain: 5% · Player wire: 1% · Panama offshore: 2.5% · Cash App: free. The Markets app lets you grow it (or lose it); the Offshore app lets you park it where subpoenas swim slower.",
    ],
  },
  {
    title: "Heat & the feds",
    spot: "Basement app — burners live there, next to the other dark tools",
    body: [
      "Every call warms you up. HEAT is the meter on your home screen; behind it, your federal CASE file grows. High heat means raids, seizures and stings get likelier and uglier.",
      "Burners are the pressure valve: each one sheds heat — −12, then −8, then −5 — and shaves your federal file. Hard cap: 3 per season, bought in the Basement at $100 / $200 / $300. Fixers, lawyers and insurance blunt what's left.",
    ],
  },
  {
    title: "The floor",
    spot: "Floor app — your coworkers, rivals and Sal himself",
    body: [
      "You don't work alone. Seventeen coworkers share the floor: they earn, scheme, snitch and race you up the plaque wall. Messages is where the group chat, Sal, your Mom, and every coworker actually talk back.",
      "Sal posts a quota every day and judges it at rollover. The quota law is printed side by side and never changes: quotas climb 10% a tier, payouts climb 15%. Hit quota, climb tiers, unlock bigger game.",
    ],
  },
  {
    title: "Seasons & saving",
    spot: "No save button exists — that's the point of this step",
    body: [
      "A season runs 14–30 days of game time, ticking in real time at the room's pace — the world moves even while you're away, and you get a \"While you were gone…\" briefing when you return.",
      "There are NO save slots and nothing to remember to save: your operator lives on the server, and this browser holds the key. Always come back in the SAME browser — open the game anywhere else and it won't know you.",
    ],
  },
];

// The phone's actual first home page, in its real order (Phone.tsx CORE),
// then the real second page (EXTRA) — the tutorial points at the true grid.
const APP_GRID = [
  { name: "Phone", icon: PhoneIcon, color: "#22c55e", note: "Live calls" },
  { name: "Messages", icon: MessageSquare, color: "#3b82f6", note: "Chat that answers" },
  { name: "Bank", icon: Landmark, color: "#0ea5e9", note: "Your money" },
  { name: "Markets", icon: TrendingUp, color: "#a855f7", note: "Grow it or lose it" },
  { name: "News", icon: Newspaper, color: "#eab308", note: "The wire" },
  { name: "Floor", icon: Users, color: "#f97316", note: "Rivals & crews" },
  { name: "Leads", icon: Contact, color: "#14b8a6", note: "Your marks" },
  { name: "Empire", icon: Building2, color: "#eab308", note: "Your own center" },
];

const EXTRA_APPS = [
  { name: "Offshore", icon: Globe2, color: "#06b6d4" },
  { name: "Basement", icon: Lock, color: "#71717a" },
  { name: "Stats", icon: Gauge, color: "#34d399" },
  { name: "My Numbers", icon: Hash, color: "#94a3b8" },
  { name: "Plaques", icon: Trophy, color: "#f59e0b" },
  { name: "Store", icon: ShoppingBag, color: "#ec4899" },
  { name: "Settings", icon: SettingsIcon, color: "#a1a1aa" },
];

export function Tutorial({ onExit, onFinish }: {
  onExit: () => void;
  onFinish: () => Promise<string>;
}) {
  const [step, setStep] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const s = STEPS[step]!;
  const last = step === STEPS.length - 1;

  const finish = async () => {
    setFinishing(true);
    try { setResult(await onFinish()); }
    catch { setResult("Tutorial complete. Your starter bundle will land on your operator next time you enter the game."); }
    setFinishing(false);
  };

  return (
    <div className="mx-auto w-full max-w-[430px] px-4 pt-6" style={{ paddingBottom: "max(7rem, calc(env(safe-area-inset-bottom) + 5.5rem))" }}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--dim)" }}>
          {result ? "Tutorial complete" : `Tutorial · Step ${step + 1} of ${STEPS.length}`}
        </p>
        <button type="button" className="flex items-center gap-1 rounded-xl px-3 py-1.5 text-sm font-medium"
          style={{ background: "var(--surface)", color: "var(--dim)", border: "1px solid var(--border)" }} onClick={onExit}>
          <X size={14} /> {result ? "Close" : "Skip"}
        </button>
      </div>

      {result ? (
        <div className="mt-6">
          <h2 className="text-xl font-bold">🎓 You're trained. Mostly.</h2>
          <div className="mt-4 rounded-2xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
            <p className="text-sm">{result}</p>
            <p className="mt-2 text-xs" style={{ color: "var(--dim)" }}>The bundle pays once per operator — replaying the tutorial is always allowed, it just pays in knowledge after the first run.</p>
          </div>
          <button type="button" className="mt-6 w-full rounded-2xl px-4 py-3 text-base font-bold"
            style={{ background: "var(--accent)", color: "var(--on-accent)" }} onClick={onExit}>
            Back to the menu
          </button>
        </div>
      ) : (
        <div className="mt-5">
          <h2 className="text-xl font-bold">{s.title}</h2>
          <p className="mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold" style={{ background: "var(--accent-dim)", color: "var(--text)", border: "1px solid var(--border)" }}>
            👀 {s.spot}
          </p>
          <div className="mt-4 space-y-3">
            {s.body.map((p, i) => <p key={i} className="text-sm leading-relaxed">{p}</p>)}
          </div>

          {step === 1 && (
            <div className="mt-5">
              <div className="grid grid-cols-4 gap-3">
                {APP_GRID.map((a) => (
                  <div key={a.name} className="flex flex-col items-center gap-1 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: a.color }}>
                      <a.icon size={22} color="#fff" />
                    </div>
                    <span className="text-[11px] font-semibold leading-tight">{a.name}</span>
                    <span className="text-[10px] leading-tight" style={{ color: "var(--dim)" }}>{a.note}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs" style={{ color: "var(--dim)" }}>Also on the phone: {EXTRA_APPS.map((a) => a.name).join(" · ")}</p>
            </div>
          )}

          <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
            {STEPS.map((_, i) => (
              <span key={i} className="h-2 w-2 rounded-full" style={{ background: i === step ? "var(--accent)" : "var(--border)" }} />
            ))}
          </div>

          <div className="mt-5 flex gap-2">
            <button type="button" disabled={step === 0}
              className="rounded-2xl px-4 py-3 text-sm font-semibold disabled:opacity-40"
              style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--border)" }}
              onClick={() => setStep((v) => Math.max(0, v - 1))}>
              Back
            </button>
            {last ? (
              <button type="button" disabled={finishing}
                className="flex-1 rounded-2xl px-4 py-3 text-base font-bold disabled:opacity-40"
                style={{ background: "var(--accent)", color: "var(--on-accent)" }} onClick={() => void finish()}>
                {finishing ? "Clocking you in…" : "Finish — claim the starter bundle"}
              </button>
            ) : (
              <button type="button"
                className="flex-1 rounded-2xl px-4 py-3 text-base font-bold"
                style={{ background: "var(--accent)", color: "var(--on-accent)" }} onClick={() => setStep((v) => Math.min(STEPS.length - 1, v + 1))}>
                Next
              </button>
            )}
          </div>
          <p className="mt-3 text-center text-xs" style={{ color: "var(--dim)" }}>Skipping is free and always allowed — the bundle is the only thing on the finish line.</p>
        </div>
      )}
    </div>
  );
}

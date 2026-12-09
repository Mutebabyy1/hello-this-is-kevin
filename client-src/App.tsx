import { useCallback, useEffect, useRef, useState } from "react";
import { Lobby, loadRooms, saveRooms, type Session } from "./Lobby";
import { Phone } from "./Phone";
import { StatsPage } from "./Stats";
import { MainMenu } from "./MainMenu";
import { Tutorial } from "./Tutorial";
import { api } from "./api";

const KEY = "kevin-mp-session";
// Tutorial bookkeeping (this browser only — the SERVER is the source of
// truth for the reward itself, tracked per operator):
//  - TUT_DONE: this browser finished the tutorial at least once, so a
//    starter bundle may be owed to an operator who hasn't claimed yet.
//  - claimKey(session): this operator's claim was already attempted/done.
const TUT_DONE = "kevin-tut-finished";
const claimKey = (s: Session) => `kevin-tut-claimed:${s.code}:${s.playerId}`;

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    return s.code && s.token ? s : null;
  } catch { return null; }
}

type View = "menu" | "lobby" | "phone" | "tutorial";

export function App() {
  const [session, setSession] = useState<Session | null>(loadSession);
  // MP-1.2.0: the main menu is the front door. The phone only opens after a
  // menu choice (Continue / lobby / tutorial), never straight from load.
  const [view, setView] = useState<View>("menu");
  const [tutReturn, setTutReturn] = useState<View>("menu");
  const [tutNote, setTutNote] = useState("");
  const claimBusy = useRef("");

  // Claim a pending starter bundle for the current operator. Safe to call
  // repeatedly: the server grants once per operator and says granted:false
  // after that; the local claim key just stops us asking every load.
  const claim = useCallback(async (s: Session, announce: boolean): Promise<boolean> => {
    if (localStorage.getItem(claimKey(s)) === "1") return false;
    if (claimBusy.current === claimKey(s)) return false;
    claimBusy.current = claimKey(s);
    try {
      const r = await api.completeTutorial({ code: s.code, token: s.token });
      localStorage.setItem(claimKey(s), "1");
      if (r.granted && announce) {
        setTutNote("🎓 Starter bundle landed on your operator: +$250 in the Bank and a stocked burner waiting in the Basement.");
      }
      return r.granted;
    } catch {
      return false; // server stays source of truth — a later load retries
    } finally {
      claimBusy.current = "";
    }
  }, []);

  // Finished-before-you-had-an-operator case: the bundle lands on its own
  // the first time a session exists in this browser.
  useEffect(() => {
    if (session && localStorage.getItem(TUT_DONE) === "1") void claim(session, true);
  }, [session, claim]);

  const finishTutorial = useCallback(async (): Promise<string> => {
    localStorage.setItem(TUT_DONE, "1");
    if (!session) {
      return "Tutorial complete. Your starter bundle — $250 + a stocked burner — lands on the first operator you play in this browser. Head to New Operator when you're ready.";
    }
    const granted = await claim(session, false);
    return granted
      ? "Tutorial complete — starter bundle landed: +$250 in your Bank, and a stocked burner waiting in the Basement (Burners & premium leads → Use stocked burner)."
      : "Tutorial complete. If this operator already collected the starter bundle, it won't pay twice — it only ever pays once. If not, it lands the next time you enter the game.";
  }, [session, claim]);

  // Owner-only stats page: reached only by typing the /stats address. It is
  // linked from nowhere in the game UI on purpose.
  const isStats = typeof window !== "undefined"
    && window.location.pathname.replace(/\/+$/, "").endsWith("/stats");
  if (isStats) {
    return (
      <div className="min-h-dvh" style={{ background: "var(--bg)", color: "var(--text)" }}>
        <StatsPage />
      </div>
    );
  }

  const openTutorial = (from: View) => { setTutReturn(from); setView("tutorial"); };

  return (
    <div className="min-h-dvh" style={{ background: "var(--bg)", color: "var(--text)" }}>
      {tutNote && view !== "tutorial" && (
        <div className="mx-auto flex w-full max-w-[430px] items-center gap-2 px-4 pt-3">
          <p className="flex-1 rounded-xl px-3 py-2 text-xs font-medium" style={{ background: "var(--accent-dim)", border: "1px solid var(--border)" }}>{tutNote}</p>
          <button type="button" aria-label="Dismiss" className="rounded-xl px-2 py-2 text-sm" style={{ color: "var(--dim)" }} onClick={() => setTutNote("")}>✕</button>
        </div>
      )}
      {view === "tutorial" ? (
        <Tutorial onExit={() => setView(tutReturn === "phone" && session ? "phone" : "menu")} onFinish={finishTutorial} />
      ) : view === "phone" && session ? (
        <Phone session={session}
          onLeave={() => { localStorage.removeItem(KEY); setSession(null); setView("menu"); }}
          onTutorial={() => openTutorial("phone")} />
      ) : view === "lobby" ? (
        <Lobby onBack={() => setView("menu")} onSession={(s) => {
          localStorage.setItem(KEY, JSON.stringify(s));
          // SP's 3 save slots translate here to a rooms/solo-worlds list on the lobby
          const name = (s as { name?: string }).name ?? "";
          const rooms = loadRooms().filter((r) => !(r.code === s.code && r.playerId === s.playerId));
          saveRooms([{ ...s, name }, ...rooms]);
          setSession(s);
          setView("phone");
        }} />
      ) : (
        <MainMenu hasSession={!!session} savedCount={loadRooms().length}
          onContinue={() => setView("phone")}
          onPlay={() => setView("lobby")}
          onTutorial={() => openTutorial("menu")} />
      )}
    </div>
  );
}

import { useState } from "react";
import { Lobby, loadRooms, saveRooms, type Session } from "./Lobby";
import { Phone } from "./Phone";

const KEY = "kevin-mp-session";

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    return s.code && s.token ? s : null;
  } catch { return null; }
}

export function App() {
  const [session, setSession] = useState<Session | null>(loadSession);
  return (
    <div className="min-h-dvh" style={{ background: "var(--bg)", color: "var(--text)" }}>
      {session ? (
        <Phone session={session} onLeave={() => { localStorage.removeItem(KEY); setSession(null); }} />
      ) : (
        <Lobby onSession={(s) => {
          localStorage.setItem(KEY, JSON.stringify(s));
          // SP's 3 save slots translate here to a rooms/solo-worlds list on the lobby
          const name = (s as { name?: string }).name ?? "";
          const rooms = loadRooms().filter((r) => !(r.code === s.code && r.playerId === s.playerId));
          saveRooms([{ ...s, name }, ...rooms]);
          setSession(s);
        }} />
      )}
    </div>
  );
}

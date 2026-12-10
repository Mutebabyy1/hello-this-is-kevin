import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Phone as PhoneIcon, Users } from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api } from "./api";
import type { Actions } from "../../server/src/actions";
import { BANKS, GENDERS, HOMETOWNS, SKINS } from "../../server/src/defs";

const FIELDS = actionFields<typeof Actions>();

export interface Session { code: string; token: string; playerId: number }

export interface SavedRoom extends Session { name: string }
export function loadRooms(): SavedRoom[] {
  try {
    const raw = localStorage.getItem("kevin-mp-rooms");
    const arr = raw ? (JSON.parse(raw) as SavedRoom[]) : [];
    return Array.isArray(arr) ? arr.filter((r) => r.code && r.token) : [];
  } catch { return []; }
}
export function saveRooms(rooms: SavedRoom[]) {
  try { localStorage.setItem("kevin-mp-rooms", JSON.stringify(rooms.slice(0, 12))); } catch { /* storage full/blocked */ }
}

export function Lobby({ onSession, onBack }: { onSession: (s: Session) => void; onBack?: () => void }) {
  const [mode, setMode] = useState<"create" | "join">("create");
  const [name, setName] = useState("");
  const [gender, setGender] = useState("Male");
  const [skin, setSkin] = useState(SKINS[2]!);
  const [bankId, setBankId] = useState<"chime" | "chase" | "wells" | "bofa" | "capone" | "cashapp" | "navyfed" | "sofi">("chime");
  const [hometown, setHometown] = useState(HOMETOWNS[0]!);
  const [customTown, setCustomTown] = useState("");
  const [pace, setPace] = useState(1);
  const [seasonLength, setSeasonLength] = useState(14);
  const [joinCode, setJoinCode] = useState("");
  const [importCode, setImportCode] = useState("");
  const [error, setError] = useState("");
  const [rooms, setRooms] = useState<SavedRoom[]>(loadRooms);
  const [roomsShown, setRoomsShown] = useState(3);
  const countsQ = useQuery({
    queryKey: ["counts"],
    queryFn: () => api.getCounts({}),
    staleTime: Infinity,
  });

  const profile = {
    name: name.trim(),
    gender, skin, bankId,
    hometown: customTown.trim() ? customTown.trim() : hometown,
  };

  const remember = (r: { code: string; token: string; playerId: number }) => {
    const next = [{ ...r, name: profile.name }, ...loadRooms().filter((x) => !(x.code === r.code && x.playerId === r.playerId))];
    saveRooms(next); setRooms(next);
  };
  const create = useMutation({
    mutationFn: async () => await api.createRoom({ profile, pace, seasonLength, importCode: importCode.trim() ? importCode.trim() : undefined }),
    onSuccess: (r) => { remember(r); onSession({ code: r.code, token: r.token, playerId: r.playerId }); },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not create the room."),
  });
  const join = useMutation({
    mutationFn: async () => await api.joinRoom({ code: joinCode.trim(), profile, importCode: importCode.trim() ? importCode.trim() : undefined }),
    onSuccess: (r) => { remember(r); onSession({ code: r.code, token: r.token, playerId: r.playerId }); },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not join that room."),
  });

  const inputCls = "w-full rounded-xl px-3 py-2 text-base";
  const inputStyle = { background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" } as const;
  const labelCls = "block text-xs font-semibold uppercase tracking-wide mb-1";

  return (
    <div className="mx-auto w-full max-w-[430px] px-4 pt-6" style={{ paddingBottom: "max(7rem, calc(env(safe-area-inset-bottom) + 5.5rem))" }}>
      {onBack && (
        <button type="button" className="mb-4 rounded-xl px-3 py-1.5 text-sm font-medium" style={{ background: "var(--surface)", color: "var(--dim)", border: "1px solid var(--border)" }} onClick={onBack}>← Main menu</button>
      )}
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: "var(--accent-dim)" }}>
          <PhoneIcon size={24} color="var(--accent)" />
        </div>
        <div>
          <h1 className="text-xl font-bold leading-tight">Hello, This Is Kevin</h1>
          <p className="text-sm" style={{ color: "var(--dim)" }}>The main game — solo or up to 4 operators, one living world.</p>
        </div>
      </div>

      {rooms.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--dim)" }}>Your rooms & solo worlds</p>
          <div className="space-y-2">
            {rooms.slice(0, roomsShown).map((r) => (
              <div key={r.code + r.playerId} className="flex items-center gap-2 rounded-2xl p-3" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{r.name || "Operator"} <span className="font-mono text-xs" style={{ color: "var(--dim)" }}>· {r.code}</span></p>
                  <p className="text-xs" style={{ color: "var(--dim)" }}>Continue this world — solo or with the room.</p>
                </div>
                <button type="button" className="rounded-xl px-3 py-2 text-sm font-semibold" style={{ background: "var(--accent-dim)", color: "var(--text)", border: "1px solid var(--border)" }}
                  onClick={() => onSession({ code: r.code, token: r.token, playerId: r.playerId })}>Continue</button>
                <button type="button" aria-label={`Forget room ${r.code}`} className="rounded-xl px-2 py-2 text-sm" style={{ color: "var(--dim)" }}
                  onClick={() => { const next = rooms.filter((x) => !(x.code === r.code && x.playerId === r.playerId)); setRooms(next); saveRooms(next); }}>✕</button>
              </div>
            ))}
          </div>
          {rooms.length > roomsShown && (
            <button type="button" className="mt-2 w-full rounded-xl px-3 py-2 text-sm font-semibold"
              style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
              onClick={() => setRoomsShown((n) => n + 3)}>
              Show more rooms ({rooms.length - roomsShown} more)
            </button>
          )}
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-2" role="tablist" aria-label="Room mode">
        {(["create", "join"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m}
            className="rounded-xl px-3 py-2 text-sm font-semibold"
            style={{ background: mode === m ? "var(--accent-dim)" : "var(--surface)", color: "var(--text)", border: "1px solid var(--border)" }}
            onClick={() => setMode(m)}>
            {m === "create" ? "Create a room" : "Join with a code"}
          </button>
        ))}
      </div>

      {mode === "join" && (
        <div className="mt-4">
          <label className={labelCls} htmlFor="join-code" style={{ color: "var(--dim)" }}>Room code</label>
          <input id="join-code" aria-label="Room code" className={inputCls} style={{ ...inputStyle, fontFamily: "ui-monospace, monospace", letterSpacing: "0.2em", textTransform: "uppercase" }}
            {...FIELDS.joinRoom.code}
            value={joinCode} onChange={(e) => setJoinCode(e.target.value)} placeholder="e.g. KQX7P" />
          <p className="mt-1 flex items-center gap-1 text-xs" style={{ color: "var(--dim)" }}><Users size={12} /> Up to 4 operators share one world.</p>
        </div>
      )}

      <div className="mt-5 space-y-4">
        <div>
          <label className={labelCls} htmlFor="op-name" style={{ color: "var(--dim)" }}>Operator name</label>
          <input id="op-name" aria-label="Operator name" className={inputCls} style={inputStyle} {...FIELDS.createRoom.profile.name} value={name} onChange={(e) => setName(e.target.value)} placeholder="The name the floor knows you by" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls} htmlFor="op-gender" style={{ color: "var(--dim)" }}>Gender</label>
            <select id="op-gender" aria-label="Gender" className={inputCls} style={inputStyle} value={gender} onChange={(e) => setGender(e.target.value)}>
              {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <span className={labelCls} style={{ color: "var(--dim)" }}>Skin tone</span>
            <div className="flex gap-1.5 pt-1">
              {SKINS.map((s) => (
                <button key={s} type="button" aria-label={`Skin tone ${s}`} className="h-9 w-9 rounded-full"
                  style={{ background: s, border: skin === s ? "3px solid var(--accent)" : "1px solid var(--border)" }}
                  onClick={() => setSkin(s)} />
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="op-bank" style={{ color: "var(--dim)" }}>Bank</label>
          <select id="op-bank" aria-label="Bank" className={inputCls} style={inputStyle} value={bankId} onChange={(e) => setBankId(e.target.value as typeof bankId)}>
            {BANKS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <p className="mt-1 text-xs" style={{ color: "var(--dim)" }}>{BANKS.find((b) => b.id === bankId)?.perk}</p>
        </div>
        <div>
          <label className={labelCls} htmlFor="op-town" style={{ color: "var(--dim)" }}>Hometown (your local paper & wire flavor)</label>
          <select id="op-town" aria-label="Hometown" className={inputCls} style={inputStyle} value={hometown} onChange={(e) => setHometown(e.target.value)}>
            {HOMETOWNS.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
          <input aria-label="Custom hometown" className={`${inputCls} mt-2`} style={inputStyle} {...FIELDS.createRoom.profile.hometown} value={customTown} onChange={(e) => setCustomTown(e.target.value)} placeholder="…or type your own town" />
        </div>
        {mode === "create" && (
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className={labelCls} htmlFor="pace" style={{ color: "var(--dim)" }}>World pace</label>
              <select id="pace" aria-label="World pace" className={inputCls} style={inputStyle} value={pace} onChange={(e) => setPace(Number(e.target.value))}>
                <option value={0.5}>Chill · day ≈ 24 min</option>
                <option value={1}>Standard · day ≈ 12 min</option>
                <option value={2}>Fast · day ≈ 6 min</option>
                <option value={4}>Blitz · day ≈ 3 min</option>
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="season" style={{ color: "var(--dim)" }}>Season length</label>
              <select id="season" aria-label="Season length" className={inputCls} style={inputStyle} value={seasonLength} onChange={(e) => setSeasonLength(Number(e.target.value))}>
                {Array.from({ length: 30 - 14 + 1 }, (_, i) => 14 + i).map((d) => (
                  <option key={d} value={d}>{d} days</option>
                ))}
              </select>
            </div>
          </div>
        )}
        <details>
          <summary className="cursor-pointer text-sm" style={{ color: "var(--accent)" }}>Import a single-player save (KEVIN1 code)</summary>
          <textarea aria-label="KEVIN1 import code" className={`${inputCls} mt-2`} style={{ ...inputStyle, minHeight: 64, fontFamily: "ui-monospace, monospace", fontSize: 12 }}
            {...FIELDS.createRoom.importCode}
            value={importCode} onChange={(e) => setImportCode(e.target.value)} placeholder="Paste a KEVIN1.… code from the single-player edition to seed your name, bank, hometown, balance, and tier" />
        </details>
      </div>

      {error && <p className="mt-4 rounded-xl px-3 py-2 text-sm" style={{ background: "#3f1d1d", color: "#fecaca", border: "1px solid var(--red)" }}>{error}</p>}

      <button type="button"
        className="mt-6 w-full rounded-2xl px-4 py-3 text-base font-bold disabled:opacity-40"
        style={{ background: "var(--accent)", color: "#06251b" }}
        disabled={!name.trim() || (mode === "join" && joinCode.trim().length < 4) || create.isPending || join.isPending}
        onClick={() => { setError(""); if (mode === "create") create.mutate(); else join.mutate(); }}>
        {mode === "create" ? "Create room & get my code" : "Join the room"}
      </button>
      <p className="mt-3 text-center text-xs" style={{ color: "var(--dim)" }}>
        The world ticks in real time at the room's pace — even while you're away. You'll get a "While you were gone…" briefing when you come back.
        First time with a new operator name? A $1,000 first-timer bonus lands with your first room — once per operator, ever.
      </p>
      <p className="mt-2 text-center text-xs" style={{ color: "var(--dim)" }}>
        {countsQ.data ? `${countsQ.data.personas} personas · ${countsQ.data.lines.toLocaleString()} lines of dialogue · ` : ""}the full single-player depth, wired for four.
      </p>
    </div>
  );
}

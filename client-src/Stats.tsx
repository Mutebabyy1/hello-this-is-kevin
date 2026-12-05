// Owner-only player counter, served at the /stats path. Deliberately NOT
// linked from anywhere in the game UI — the owner reaches it by typing the
// address. The password is checked server-side against the STATS_PASSWORD
// environment variable (see the getStats action); it never ships in this
// bundle and is never stored. When the variable is unset on the server the
// feature is disabled and this page renders as a plain 404.

import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api } from "./api";
import type { Actions } from "../../server/src/actions";

const FIELDS = actionFields<typeof Actions>();

type StatsData = Awaited<ReturnType<typeof api.getStats>>;

function BigCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="py-4" style={{ borderBottom: "1px solid var(--border)" }}>
      <div className="text-5xl font-bold tabular-nums">{value.toLocaleString("en-US")}</div>
      <div className="mt-1 text-base" style={{ color: "var(--dim)" }}>{label}</div>
    </div>
  );
}

export function StatsPage() {
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState("");
  const probed = useRef(false);

  const mut = useMutation({
    mutationFn: async (pw: string) => await api.getStats({ password: pw }),
    onError: (e) => setFailure(e instanceof Error ? e.message : "Something went wrong — try again."),
  });

  // Probe once on load (empty password): if the feature is disabled on the
  // server, show the 404 face immediately instead of a password form that
  // can never succeed. A "wrong" probe result just shows the form, clean.
  useEffect(() => {
    if (probed.current) return;
    probed.current = true;
    mut.mutate("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const data = mut.data;
  const status = data?.status;

  if (status === "disabled") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
        <div className="text-6xl font-bold">404</div>
        <p className="mt-2 text-base" style={{ color: "var(--dim)" }}>This page doesn't exist.</p>
      </main>
    );
  }

  if (data && status === "ok") {
    const s: StatsData = data;
    return (
      <main className="mx-auto min-h-dvh max-w-md px-6 py-10">
        <h1 className="text-2xl font-bold">Player counter</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--dim)" }}>Numbers pulled {s.pulledAt} (Eastern)</p>
        <div className="mt-4">
          <BigCount label="Operators ever created" value={s.totalOperators ?? 0} />
          <BigCount label="Rooms ever created" value={s.totalRooms ?? 0} />
          <BigCount label="New operators today" value={s.newToday ?? 0} />
          <BigCount label="New operators — last 7 days" value={s.newLast7Days ?? 0} />
          <BigCount label="Operators active — last 24 hours" value={s.activeLast24h ?? 0} />
        </div>
      </main>
    );
  }

  const showWrong = submitted && status === "wrong";
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <h1 className="text-2xl font-bold">Owner stats</h1>
      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          setFailure("");
          setSubmitted(true);
          mut.mutate(password);
        }}
      >
        <label className="block text-sm" style={{ color: "var(--dim)" }} htmlFor="stats-password">
          Password
        </label>
        <input
          id="stats-password"
          {...FIELDS.getStats.password}
          type="password"
          autoComplete="current-password"
          className="mt-2 w-full rounded-xl px-4 py-3 text-base"
          style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text)" }}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {showWrong && (
          <p className="mt-3 text-sm" style={{ color: "var(--red)" }}>Wrong password.</p>
        )}
        {failure && (
          <p className="mt-3 text-sm" style={{ color: "var(--red)" }}>{failure}</p>
        )}
        <button
          type="submit"
          disabled={mut.isPending}
          className="mt-5 w-full rounded-xl px-4 py-3 text-base font-semibold disabled:opacity-50"
          style={{ background: "var(--accent)", color: "#06281b" }}
        >
          {mut.isPending ? "Checking…" : "View stats"}
        </button>
      </form>
    </main>
  );
}

// Host-only privileged functions for Hello, This Is Kevin.
//
// The ONLY host capability the game needs is reading the STATS_PASSWORD
// environment variable for the owner-only player counter. The password
// value itself never crosses into action code and never reaches the
// client: one function reports whether a password is configured at all,
// the other answers a yes/no "does this attempt match?" — the secret
// stays on the host side of the boundary.

import { definePrivilegedContracts, definePrivilegedHandlers, z } from "@hatch/space-sdk";

export const privileged = definePrivilegedContracts({
  statsPasswordStatus: {
    request: z.object({}),
    response: z.object({ configured: z.boolean() }),
  },
  checkStatsPassword: {
    request: z.object({ password: z.string() }),
    response: z.object({ ok: z.boolean() }),
  },
});

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const privilegedHandlers = definePrivilegedHandlers(privileged, {
  statsPasswordStatus() {
    return { configured: !!process.env.STATS_PASSWORD };
  },
  checkStatsPassword(args) {
    const expected = process.env.STATS_PASSWORD;
    if (!expected) return { ok: false };
    return { ok: sameSecret(args.password, expected) };
  },
});

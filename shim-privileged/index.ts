// Standalone stand-in for the generated `@space/privileged` module.
//
// In Muse, the build generates this module from the contract block in
// game/privileged.ts and the host executes the handlers out-of-process.
// Here the descriptors are declared directly with the shim SDK, and
// lib/ctx.ts runs the very same handlers from game/privileged.ts
// in-process. The contract names and schemas MUST stay in lockstep with
// game/privileged.ts — they are the same two functions:
// statsPasswordStatus and checkStatsPassword (the STATS_PASSWORD check
// behind the owner-only /stats player counter).

import { definePrivilegedContracts, z } from "@hatch/space-sdk";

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

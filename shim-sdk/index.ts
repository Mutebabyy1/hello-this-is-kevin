// Standalone stand-in for the Muse `@hatch/space-sdk` server surface.
//
// The game's server code (game/actions.ts, game/act.ts, game/roomio.ts)
// was written against the Muse Spaces runtime, which provides exactly
// three things this shim replaces:
//
//   1. `defineAction` — in Muse it registers an action with the platform;
//      here it simply returns the definition so server.ts can dispatch to
//      it over HTTP. Request/response validation still happens in
//      server.ts, using the same Zod schemas the game declares.
//   2. `z` — re-exported from Zod, identical to the Muse runtime.
//   3. The `Ctx` / `ActionsModule` types — erased at runtime; the real ctx
//      (SQLite database) is built in lib/ctx.ts.
//
// Nothing about the game's logic changes: the files in game/ are
// byte-for-byte the files the live Muse artifact runs.

import { z } from "zod";

export { z };

export interface ActionDef {
  description?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  request: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  response: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handler: (ctx: any, args: any) => Promise<any>;
}

export function defineAction(def: ActionDef): ActionDef {
  return def;
}

// Privileged contracts: in Muse these descriptors are generated into
// `@space/privileged` and the host runs the handlers in
// game/privileged.ts out-of-process. Standalone, the descriptors are plain
// named objects (see shim-privileged/) and lib/ctx.ts dispatches
// ctx.executePrivileged straight to those same handlers in-process — the
// game code path is identical either way.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function definePrivilegedContracts(specs: Record<string, { request: any; response: any }>) {
  const out: Record<string, unknown> = {};
  for (const [name, spec] of Object.entries(specs)) {
    out[name] = { name, request: spec.request, response: spec.response };
  }
  return out;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function definePrivilegedHandlers(contracts: any, handlers: Record<string, (args: any) => unknown>) {
  return {
    format: "hatch-space-privileged-handlers-v1",
    entries: Object.entries(handlers).map(([name, handler]) => ({
      contract: contracts[name],
      handler,
    })),
    // Name-keyed view of the same handlers. lib/ctx.ts dispatches by
    // contract NAME and accepts either shape, so the two files can never
    // silently disagree about the registry's layout.
    byName: { ...handlers },
  };
}

// Type-only surface used by the game code. The standalone ctx object is
// assembled in lib/ctx.ts and structurally provides everything handlers
// touch: ctx.db() and ctx.invalidateQueries().
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Ctx = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ActionsModule = Record<string, ActionDef>;

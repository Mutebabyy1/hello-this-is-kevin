// Hello, This Is Kevin — standalone production server.
//
// One process does everything the game needs on a generic host:
//   - serves the built game (public/) at /
//   - answers the game's action calls at POST /actions
//     ({ action, args } -> { data }, the exact protocol the game's own
//     client speaks — see client-src/api.ts)
//   - persists everything to a local SQLite file (see lib/ctx.ts)
//
// Configuration is environment-only: PORT (set by Railway/Render),
// DATA_DIR, and the optional STATS_PASSWORD (enables the owner-only
// /stats player counter when set; the route does not exist without it).
// No secrets or dev values are baked in, and the game needs no API keys
// at all.

import { existsSync } from "node:fs";
import { join, normalize } from "node:path";
import { Actions } from "./game/actions";
import { makeCtx } from "./lib/ctx";

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = join(import.meta.dir, "public");
const ctx = makeCtx();

// Serialize ALL action calls. Every gameplay action loads a room's world
// document, ticks it, mutates it and saves it back; two operators acting
// in the same room at the same instant must never interleave that
// read-modify-write. Kevin's actions are all fast rules-engine work
// (there is no model call anywhere in the game), so a single queue costs
// nothing and removes a whole class of shared-world races.
let chain: Promise<unknown> = Promise.resolve();
function serialized<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(fn, fn);
  chain = run.then(
    () => {},
    () => {},
  );
  return run;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

// --- Owner-only stats page (/stats) ---------------------------------------
// A private player counter for the game's owner, linked from NOWHERE in
// the game UI. The password is the STATS_PASSWORD environment variable,
// checked server-side by the game's own getStats action (the secret itself
// is read only by the privileged handler in game/privileged.ts). When
// STATS_PASSWORD is not set, /stats does not exist: a plain 404 for every
// method, exactly like any other unknown path. A wrong password gets a
// plain "Wrong password." and nothing else — no counts, no hints.

function statsHtml(body: string, status = 200): Response {
  return new Response(
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Owner stats</title>
<style>
  body { font-family: system-ui, sans-serif; background: #08090b; color: #f4f4f5; margin: 0; }
  main { max-width: 28rem; margin: 0 auto; padding: 2.5rem 1.5rem; }
  h1 { font-size: 1.5rem; margin: 0 0 .25rem; }
  .dim { color: #9d9da8; }
  .count { padding: 1rem 0; border-bottom: 1px solid #2b2b33; }
  .num { font-size: 3rem; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1.1; }
  label { display: block; font-size: .875rem; color: #9d9da8; }
  input { width: 100%; box-sizing: border-box; margin-top: .5rem; padding: .75rem 1rem; font-size: 1rem; border-radius: .75rem; border: 1px solid #2b2b33; background: #17171c; color: #f4f4f5; }
  button { width: 100%; margin-top: 1.25rem; padding: .75rem 1rem; font-size: 1rem; font-weight: 600; border: 0; border-radius: .75rem; background: #34d399; color: #06281b; }
  .err { color: #ef4444; font-size: .875rem; margin-top: .75rem; }
</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

function statsForm(error: string): string {
  return `<h1>Owner stats</h1>
<form method="post" action="/stats">
  <label for="pw">Password</label>
  <input id="pw" name="password" type="password" autocomplete="current-password" maxlength="200" />
  ${error ? `<p class="err">${error}</p>` : ""}
  <button type="submit">View stats</button>
</form>`;
}

async function handleStats(req: Request): Promise<Response> {
  if (!process.env.STATS_PASSWORD) return new Response("Not found", { status: 404 });
  if (req.method === "GET" || req.method === "HEAD") return statsHtml(statsForm(""));
  if (req.method !== "POST") return new Response("Not found", { status: 404 });
  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");
  const def = Actions.getStats;
  const parsed = def.request.safeParse({ password });
  if (!parsed.success) return statsHtml(statsForm("Wrong password."), 401);
  // Never let an unexpected failure escape as the host's bare 500 page:
  // log the real error (host logs are the diagnosis) and re-render the
  // form with a plain retry message. Expected outcomes are unaffected —
  // a wrong password is the action's own "wrong" result, handled below.
  let data: Awaited<ReturnType<typeof def.handler>>;
  try {
    data = await serialized(async () => def.response.parse(await def.handler(ctx, parsed.data)));
  } catch (e) {
    console.error("[stats] getStats failed:", e);
    return statsHtml(statsForm("Something went wrong — try again."), 500);
  }
  if (data.status === "disabled") return new Response("Not found", { status: 404 });
  if (data.status !== "ok") return statsHtml(statsForm("Wrong password."), 401);
  const row = (label: string, value: number) =>
    `<div class="count"><div class="num">${value.toLocaleString("en-US")}</div><div class="dim">${label}</div></div>`;
  return statsHtml(`<h1>Player counter</h1>
<p class="dim">Numbers pulled ${data.pulledAt ?? ""} (Eastern)</p>
${row("Operators ever created", data.totalOperators ?? 0)}
${row("Rooms ever created", data.totalRooms ?? 0)}
${row("New operators today", data.newToday ?? 0)}
${row("New operators — last 7 days", data.newLast7Days ?? 0)}
${row("Operators active — last 24 hours", data.activeLast24h ?? 0)}`);
}

async function handleAction(req: Request): Promise<Response> {
  let payload: { action?: unknown; args?: unknown };
  try {
    payload = (await req.json()) as { action?: unknown; args?: unknown };
  } catch {
    return json({ error: "Request body was not JSON." }, 400);
  }
  const name = typeof payload.action === "string" ? payload.action : "";
  const def = (Actions as Record<string, (typeof Actions)[keyof typeof Actions]>)[name];
  if (!def) return json({ error: `Unknown action: ${name || "(none)"}` }, 404);

  const parsed = def.request.safeParse(payload.args ?? {});
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const where = first?.path?.length ? `${first.path.join(".")}: ` : "";
    return json({ error: `${where}${first?.message ?? "Invalid arguments."}` }, 400);
  }

  try {
    const data = await serialized(async () => {
      const result = await def.handler(ctx, parsed.data);
      // Validate on the way out, exactly like the Muse runtime does, so a
      // bad result is a server error — never silent corruption on a client.
      return def.response.parse(result);
    });
    return json({ data });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error(`[action ${name}]`, e);
    return json({ error: message }, 400);
  }
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function serveStatic(pathname: string): Response {
  const rel = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  const filePath = join(PUBLIC_DIR, rel === "/" || rel === "." ? "index.html" : rel);
  if (existsSync(filePath)) {
    const file = Bun.file(filePath);
    if (file.size > 0) {
      const ext = filePath.slice(filePath.lastIndexOf("."));
      const headers: Record<string, string> = {
        "content-type": MIME[ext] ?? file.type ?? "application/octet-stream",
      };
      // Fingerprinted assets never change; the HTML shell always revalidates.
      if (rel.startsWith("assets/")) headers["cache-control"] = "public, max-age=31536000, immutable";
      return new Response(file, { headers });
    }
  }
  // SPA fallback: any other path is the game shell.
  return new Response(Bun.file(join(PUBLIC_DIR, "index.html")), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

const server = Bun.serve({
  port: PORT,
  hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/healthz") return json({ ok: true });
    if (url.pathname === "/stats") return handleStats(req);
    if (req.method === "POST" && url.pathname.endsWith("/actions")) {
      return handleAction(req);
    }
    if (req.method === "GET" || req.method === "HEAD") return serveStatic(url.pathname);
    return new Response("Not found", { status: 404 });
  },
});

console.log(`Hello, This Is Kevin is live on http://0.0.0.0:${server.port}`);

// Owner-stats startup self-check. When STATS_PASSWORD is set, exercise
// the exact privileged dispatch the /stats POST depends on — once, at
// boot, where the host logs can see the result. A broken dispatch (the
// failure mode behind a 500 on every /stats submit) announces itself
// here with the real error instead of hiding until the owner submits
// the form. This never blocks serving and never prints the password.
if (process.env.STATS_PASSWORD) {
  try {
    const probe = await serialized(async () =>
      Actions.getStats.response.parse(await Actions.getStats.handler(ctx, { password: "" })),
    );
    if (probe.status === "wrong") {
      console.log("[stats] owner stats enabled — privileged dispatch verified at boot.");
    } else {
      console.warn(`[stats] owner stats self-check got an unexpected status: ${probe.status}`);
    }
  } catch (e) {
    console.error("[stats] owner stats self-check FAILED — /stats submits will fail until this is fixed:", e);
  }
}

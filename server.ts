// Hello, This Is Kevin — standalone production server.
//
// One process does everything the game needs on a generic host:
//   - serves the built game (public/) at /
//   - answers the game's action calls at POST /actions
//     ({ action, args } -> { data }, the exact protocol the game's own
//     client speaks — see client-src/api.ts)
//   - persists everything to a local SQLite file (see lib/ctx.ts)
//
// Configuration is environment-only: PORT (set by Railway/Render) and
// DATA_DIR. No secrets or dev values are baked in, and the game needs
// no API keys at all.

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
    if (req.method === "POST" && url.pathname.endsWith("/actions")) {
      return handleAction(req);
    }
    if (req.method === "GET" || req.method === "HEAD") return serveStatic(url.pathname);
    return new Response("Not found", { status: 404 });
  },
});

console.log(`Hello, This Is Kevin is live on http://0.0.0.0:${server.port}`);

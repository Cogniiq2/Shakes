/**
 * Eigener Worker-Einstieg (wrangler.jsonc → main). Entspricht OpenNexts `.open-next/worker.js` und nimmt dem
 * Next-Server zwei Aufgaben ab, die ihn sonst kalt laden würden (4,5 MB Bundle, 140–300 ms CPU beim ersten
 * Aufruf je Isolate – auf dem Workers-Free-Plan sind 10 ms je Anfrage dokumentiert):
 *
 *   1. POST /api/bestellung/  → lib/order/handler.ts direkt (dieselbe Funktion wie die Next-Route)
 *   2. Unbekannte Adressen    → vorgerenderte 404-Seite, NACH OpenNexts Routing (Weiterleitungen und
 *                                Cache haben Vorrang; nur was danach beim Next-Server landen würde und
 *                                keine bekannte Seite ist, bekommt die statische 404)
 *
 * Alles andere läuft unverändert durch OpenNext. Bei einem OpenNext-Update die Importe unten mit
 * `.open-next/worker.js` abgleichen (die Version ist in package.json fest gepinnt).
 */
// @ts-expect-error: entsteht beim Build (opennextjs-cloudflare build)
import { handleCdnCgiImageRequest, handleImageRequest, isCdnCgiImageRequest } from "../.open-next/cloudflare/images.js";
// @ts-expect-error: entsteht beim Build
import { runWithCloudflareRequestContext } from "../.open-next/cloudflare/init.js";
// @ts-expect-error: entsteht beim Build
import { maybeGetSkewProtectionResponse } from "../.open-next/cloudflare/skew-protection.js";
// @ts-expect-error: entsteht beim Build
import { handler as middlewareHandler } from "../.open-next/middleware/handler.mjs";
import { securityHeaders } from "../lib/security-headers";
import buildEnv from "./build-env.generated.json";

// @ts-expect-error: entsteht beim Build
export { DOQueueHandler } from "../.open-next/.build/durable-objects/queue.js";
// @ts-expect-error: entsteht beim Build
export { DOShardedTagCache } from "../.open-next/.build/durable-objects/sharded-tag-cache.js";
// @ts-expect-error: entsteht beim Build
export { BucketCachePurge } from "../.open-next/.build/durable-objects/bucket-cache-purge.js";

type Env = Record<string, unknown> & { ASSETS?: { fetch: typeof fetch } };

const ORDER_PATH = "/api/bestellung/";
const production = buildEnv.siteEnv === "production";

function withSiteHeaders(res: Response): Response {
  const headers = new Headers(res.headers);
  for (const { key, value } of securityHeaders) if (!headers.has(key)) headers.set(key, value);
  if (!production) headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

async function orderResponse(request: Request, env: Env): Promise<Response> {
  const { handleOrderPost, methodNotAllowed } = await import("../lib/order/handler");
  if (request.method !== "POST") return methodNotAllowed();
  const vars = Object.fromEntries(Object.entries(env).filter(([, v]) => typeof v === "string")) as Record<string, string>;
  return handleOrderPost(request, { env: vars, environment: production ? "production" : "staging" });
}

/** Seiten, die der Next-Server tatsächlich kennt (alle vorgerendert, dynamicParams=false) */
let known: Set<string> | null = null;
async function isKnownRoute(pathname: string): Promise<boolean> {
  if (!known) {
    const manifest = (await import("../.next/prerender-manifest.json")).default as { routes: Record<string, unknown> };
    known = new Set(Object.keys(manifest.routes));
  }
  const p = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  return known.has(p) || p.startsWith("/api/");
}

async function notFound(method: string): Promise<Response> {
  const html = (await import("../.next/server/app/_not-found.html")).default as string;
  return withSiteHeaders(
    new Response(method === "HEAD" ? null : html, {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-cache, no-store, max-age=0, must-revalidate" },
    }),
  );
}

const worker = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === ORDER_PATH) return withSiteHeaders(await orderResponse(request, env));

    return runWithCloudflareRequestContext(request, env, ctx, async () => {
      const response = maybeGetSkewProtectionResponse(request);
      if (response) return response;
      if (isCdnCgiImageRequest(request)) return handleCdnCgiImageRequest(url, env);
      if (url.pathname === `${globalThis.__NEXT_BASE_PATH__}/_next/image${globalThis.__TRAILING_SLASH__ ? "/" : ""}`) {
        return await handleImageRequest(url, request.headers, env);
      }
      const reqOrResp = await middlewareHandler(request, env, ctx);
      if (reqOrResp instanceof Response) return reqOrResp;

      // Weder Weiterleitung noch Cache-Treffer: unbekannte Adressen ohne Next-Server beantworten
      const method = reqOrResp.method;
      if ((method === "GET" || method === "HEAD") && !(await isKnownRoute(new URL(reqOrResp.url).pathname))) return notFound(method);

      const { handler } = await import("../.open-next/server-functions/default/handler.mjs");
      return handler(reqOrResp, env, ctx, request.signal);
    });
  },
};

export default worker;

declare global {
  // von OpenNext beim Build gesetzt
  var __NEXT_BASE_PATH__: string;
  var __TRAILING_SLASH__: boolean;
}

/**
 * POST /api/bestellung – Next-Route für lokale Entwicklung, `next start` und die Tests.
 * In Produktion beantwortet der eigene Worker-Einstieg (worker/index.ts) diese Adresse mit derselben Funktion,
 * ohne den Next-Server zu laden. Logik: lib/order/handler.ts.
 */
import { isProduction } from "@/lib/site";
import { handleOrderPost, methodNotAllowed } from "@/lib/order/handler";

export function POST(request: Request): Promise<Response> {
  return handleOrderPost(request, { env: process.env, environment: isProduction ? "production" : process.env.NODE_ENV === "development" ? "development" : "staging" });
}

export function GET(): Response {
  return methodNotAllowed();
}

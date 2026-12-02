import { catalogue, toSummary } from "@/lib/catalogue";

/** Statischer Suchindex – wird erst beim Öffnen der Suche geladen (hält das Start-Bundle klein). */
export const dynamic = "force-static";

export function GET() {
  return Response.json(catalogue.all().map(toSummary), { headers: { "Cache-Control": "public, max-age=3600" } });
}

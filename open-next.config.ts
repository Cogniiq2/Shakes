// OpenNext-Konfiguration für Cloudflare Workers.
// Alle Seiten sind vorgerendert (kein ISR, keine Revalidierung). Ohne Incremental Cache rendert der Worker
// jede vorgerenderte Seite bei jedem Aufruf neu (x-nextjs-cache: MISS) und überschreitet auf dem Workers-Free-Plan
// sporadisch das CPU-Limit (503 "exceeded resource limits", danach 500er). Der Static-Assets-Cache liefert die beim
// Build erzeugten Seiten und RSC-Daten direkt aus den Worker-Assets: kein R2, kein KV, keine Kosten, schreibgeschützt.
// https://opennext.js.org/cloudflare/caching
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});

import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

/** Freigabeprüfung: `npm run release:check` – muss vor dem Produktions-Release grün sein (docs/RELEASE.md). */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { include: ["tests/release/**/*.test.ts"], environment: "node" },
});

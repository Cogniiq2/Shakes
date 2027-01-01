/**
 * Prüft die versionierten n8n-Workflows (n8n/) gegen das, was die Website erwartet – inklusive Ausführung der
 * Code-Knoten. Die Live-Workflows in n8n müssen diesen Dateien entsprechen (docs/N8N-PRODUCTION.md).
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

type Node = { name: string; type: string; parameters: Record<string, unknown>; onError?: string; retryOnFail?: boolean; credentials?: unknown };
type Wf = { nodes: Node[]; connections: Record<string, { main: Array<Array<{ node: string }>> }>; settings: Record<string, unknown> };
const load = (env: string) => JSON.parse(readFileSync(`n8n/schake-volz-email-${env}.json`, "utf8")) as Wf;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor as new (...a: string[]) => (...x: unknown[]) => Promise<Array<{ json: Record<string, unknown> }>>;

function prepare(wf: Wf, to = "inhaber@test-schake-volz.de") {
  const code = String(wf.nodes.find((n) => n.name === "E-Mail vorbereiten")!.parameters.jsCode).replace(/const TO = '[^']*';/, `const TO = '${to}';`);
  return new AsyncFunction("$input", "$", code);
}
const payload = (environment: string, id = "SV-270101-ABCD") => ({
  body: {
    type: "order.request", version: 1, environment, id, createdAt: new Date().toISOString(),
    email: { subject: "Bestellanfrage SV-270101-ABCD", html: "<p>x</p>", text: "x", replyTo: "k@test-schake-volz.de" },
    customerEmail: { to: "k@test-schake-volz.de", subject: "Ihre Bestellanfrage SV-270101-ABCD – noch unverbindlich", html: "<p>h</p>", text: "t", replyTo: "info@schakesbier.de" },
    order: { customer: { email: "k@test-schake-volz.de" }, items: [{}] },
  },
  headers: { "x-sv-event": "order.request", "x-sv-delivery": id, "idempotency-key": id },
});

describe.each([["production", "schake-volz-email-production-v1"], ["staging", "schake-volz-email-staging-v1"]])("n8n-Workflow %s", (env, path) => {
  const wf = load(env);
  const node = (n: string) => wf.nodes.find((x) => x.name === n)!;

  it("Webhook: POST, eigener Pfad, Header Auth, Antwort über Respond-Knoten", () => {
    const hook = node("Bestellanfrage empfangen");
    expect(hook.parameters).toMatchObject({ path, httpMethod: "POST", authentication: "headerAuth", responseMode: "responseNode" });
  });

  it("Datenschutz und Laufzeit: keine gespeicherten Ausführungen, 30 s Timeout", () => {
    expect(wf.settings).toMatchObject({ saveDataSuccessExecution: "none", saveDataErrorExecution: "none", saveManualExecutions: false, executionTimeout: 30 });
  });

  it("keine doppelte Inhaber-E-Mail: kein Retry; Bestätigung läuft erst nach der Antwort und bricht nichts ab", () => {
    expect(node("Bestellanfrage senden").retryOnFail).toBe(false);
    expect(node("Eingangsbestätigung senden")).toMatchObject({ onError: "continueRegularOutput", retryOnFail: false });
    expect(wf.connections["Antwort an Website"].main[0][0].node).toBe("Eingangsbestätigung vorbereiten");
    expect(wf.connections["Eingangsbestätigung vorbereiten"].main[0][0].node).toBe("Eingangsbestätigung senden");
  });

  it("Absender IONOS-Postfach; Empfänger-Platzhalter sperrt bis zur Freigabe (fail closed)", async () => {
    const code = String(node("E-Mail vorbereiten").parameters.jsCode);
    expect(code).toContain("const FROM = 'info@getraenkeservice-bayreuth.de';");
    expect(code).toContain(`const ENV = '${env}';`);
    const locked = new AsyncFunction("$input", "$", code);
    await expect(locked({ first: () => ({ json: payload(env) }) })).rejects.toThrow();
  });

  it(`Betreff: ${env === "production" ? "ohne" : "mit"} [TEST]; falsche Umgebung wird abgelehnt`, async () => {
    const r = (await prepare(wf)({ first: () => ({ json: payload(env) }) }))[0].json as { subject: string; customer: { subject: string } };
    if (env === "production") {
      expect(r.subject).toBe("Bestellanfrage SV-270101-ABCD");
      expect(r.customer.subject).not.toContain("[TEST]");
    } else {
      expect(r.subject.startsWith("[TEST] ")).toBe(true);
      expect(r.customer.subject.startsWith("[TEST] ")).toBe(true);
    }
    const other = env === "production" ? "staging" : "production";
    await expect(prepare(wf)({ first: () => ({ json: payload(other) }) })).rejects.toThrow();
  });
});

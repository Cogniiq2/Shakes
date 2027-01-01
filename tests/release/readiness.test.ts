/**
 * Freigabe-Blocker als ausführbare Prüfung. Jeder rote Punkt ist eine fehlende, bestätigte Angabe –
 * NICHT durch Ausdenken „grün machen“: erst eintragen, wenn der Kunde bzw. die Fachperson sie bestätigt hat.
 * Siehe docs/RELEASE.md und docs/CLIENT-CONFIRMATION-REQUIRED.md.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { company } from "@/lib/business";
import { catalogue } from "@/lib/catalogue";

describe("Rechtliches", () => {
  it("Q1: Firmierung exakt laut Handelsregister bestätigt", () => expect(company.legalNameConfirmed).toBe(true));
  it("Q39: Betreiber und Serverstandort der n8n-Instanz in der Datenschutzerklärung", () => {
    expect(company.processors.automation.operator).toBeTruthy();
    expect(company.processors.automation.location).toBeTruthy();
  });
  it("Q39: Auftragsverarbeitung mit dem E-Mail-Anbieter (IONOS) beauftragt oder abgeschlossen, mit Datum", () => {
    const dpa = company.processors.email.dpa;
    expect(dpa?.status).toMatch(/^(ordered|concluded)$/);
    expect(dpa?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("Art. 28 DSGVO: AVV zwischen der GmbH und dem Betreiber von n8n/Hosting (Cogniiq) abgeschlossen", () => {
    expect(company.processors.automation.dpa?.status).toBe("concluded");
  });
  it("Q4: Impressum und Datenschutz von einer Fachperson freigegeben (Vermerk in docs/RELEASE.md)", () => {
    expect(readFileSync("docs/RELEASE.md", "utf8")).toMatch(/^- \[x\] Q4 /m);
  });
});

describe("Produktdaten", () => {
  it("Q42: Harfensekt (101) – Bildidentität bestätigt (Bildhinweis entfernt) oder Bild entfernt", () => {
    const v = catalogue.byArticleNumber("101")[0];
    expect(!v.image || !/Blauer Silvaner/.test(v.image.note ?? "")).toBe(true);
  });
  it("Q33: Coca-Cola 20 × 0,5 (3203) Preis vom Kunden bestätigt (Vermerk in docs/RELEASE.md)", () => {
    expect(readFileSync("docs/RELEASE.md", "utf8")).toMatch(/^- \[x\] Q33 /m);
  });
});

describe("Bestellungen", () => {
  it("Q45: Produktions-Workflow aktiv, Empfänger bestätigt, Testbestellung angekommen (Vermerk in docs/RELEASE.md)", () => {
    expect(readFileSync("docs/RELEASE.md", "utf8")).toMatch(/^- \[x\] Q45 /m);
  });
});

describe("Bildrechte", () => {
  it("Q23/Q30/Q32/Q44: schriftliche Bildfreigaben liegen vor (Vermerk in docs/RELEASE.md)", () => {
    expect(readFileSync("docs/RELEASE.md", "utf8")).toMatch(/^- \[x\] Bildrechte /m);
  });
});

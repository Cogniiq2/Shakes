import type { Metadata } from "next";
import { LegalLayout } from "@/components/sections/LegalLayout";
import { isProduction, mailto, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum von Schake's Bier, Teichweg 14, 95448 Bayreuth.",
  alternates: { canonical: "/impressum/" },
};

/**
 * Enthält ausschließlich Angaben, die aus offiziellen Quellen belegt sind.
 * Offene Pflichtangaben: docs/CLIENT-CONFIRMATION-REQUIRED.md (Launch-Blocker).
 */
export default function ImpressumPage() {
  return (
    <LegalLayout
      eyebrow="Rechtliches"
      title="Impressum"
      note={
        isProduction ? undefined : (
          <>
            <strong>Nur in der Vorschau sichtbar:</strong> Vor Veröffentlichung fehlen noch Registergericht und Registernummer, Umsatzsteuer-Identifikationsnummer (sofern vorhanden), die Erklärung zur Verbraucherstreitbeilegung sowie die Bestätigung der Kontakt-E-Mail-Adresse. Diese Angaben muss Schake&rsquo;s Bier liefern.
          </>
        )
      }
    >
      <h2>Angaben gemäß § 5 DDG</h2>
      <address>
        <p>
          {site.legalName}
          <br />
          Inhaber: {site.owner}
          <br />
          {site.address.street}
          <br />
          {site.address.postalCode} {site.address.city}
        </p>
      </address>

      <h2>Kontakt</h2>
      <p>
        Telefon: <a href={site.phone.href}>{site.phone.display}</a>
        <br />
        E-Mail: <a href={mailto("Anfrage")}>{site.email}</a>
      </p>

      <h2>Preisangaben</h2>
      <p>
        Alle genannten Preise sind Endpreise inklusive der gesetzlichen Mehrwertsteuer, zuzüglich des jeweils ausgewiesenen Pfands. Grundpreise beziehen sich auf einen Liter ohne Pfand. Die Preise entsprechen der Preisliste, gültig ab {site.priceList.validFromLabel}. Irrtümer, Lieferengpässe und Auslistungen vorbehalten. Diese Website dient der Information, ein Vertrag kommt erst durch die telefonische oder schriftliche Bestellung und deren Annahme zustande.
      </p>

      <h2>Jugendschutz</h2>
      <p>Kein Verkauf alkoholischer Getränke an Minderjährige. Bier, Wein und Sekt geben wir nicht an Personen unter 16 Jahren ab, Spirituosen nicht an Personen unter 18 Jahren.</p>

      <h2>Marken und Abbildungen</h2>
      <p>
        Die auf dieser Website genannten Marken und Produktnamen sind Eigentum der jeweiligen Hersteller. Schake&rsquo;s Bier ist nicht brauereigebunden und führt diese Produkte als Teil seines Sortiments. Produktabbildungen zeigen die Originalflaschen, Etikett und Ausstattung können abweichen.
      </p>

      <h2>Haftung für Links</h2>
      <p>Diese Website enthält Links zu externen Websites Dritter. Auf deren Inhalte haben wir keinen Einfluss, verantwortlich ist stets der jeweilige Anbieter.</p>
    </LegalLayout>
  );
}

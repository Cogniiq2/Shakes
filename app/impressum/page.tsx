import type { Metadata } from "next";
import { LegalLayout } from "@/components/sections/LegalLayout";
import { isProduction, mailto, site } from "@/lib/site";
import { company } from "@/lib/business";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Impressum der Getränkeservice Schake und Volz GmbH, Esbachgraben 3, 95463 Bindlach. Amtsgericht Bayreuth, HRB 8755.",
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
            <strong>Nur in der Vorschau sichtbar:</strong> Vor Veröffentlichung fehlen noch die exakte Firmierung laut Handelsregister (&bdquo;und&ldquo; oder &bdquo;&amp;&ldquo;), und die Erklärung zur Verbraucherstreitbeilegung.
          </>
        )
      }
    >
      <h2>Angaben gemäß § 5 DDG</h2>
      <address>
        <p>
          {company.legalName}
          <br />
          {company.address.street}
          <br />
          {company.address.postalCode} {company.address.city}
        </p>
      </address>
      <p>Vertreten durch die Geschäftsführer {company.managingDirectors.join(" und ")}.</p>

      <h2>Registereintrag</h2>
      <p>
        Registergericht: {company.register.court}
        <br />
        Registernummer: {company.register.number}
      </p>
      {/* Erscheint erst, wenn eine Nummer zugeteilt ist (lib/business.ts). Keine Steuernummer veröffentlichen. */}
      {company.vatId && (
        <>
          <h2>Umsatzsteuer-Identifikationsnummer</h2>
          <p>gemäß § 27a Umsatzsteuergesetz: {company.vatId}</p>
        </>
      )}
      {company.economicId && (
        <>
          <h2>Wirtschafts-Identifikationsnummer</h2>
          <p>gemäß § 139c Abgabenordnung: {company.economicId}</p>
        </>
      )}

      <h2>Kontakt</h2>
      <p>
        Telefon: <a href={site.phone.href}>{site.phone.display}</a>
        <br />
        E-Mail: <a href={mailto("Anfrage")}>{site.email}</a>
      </p>

      <h2>Preisangaben</h2>
      <p>
        Alle genannten Preise sind Endpreise inklusive der gesetzlichen Mehrwertsteuer, zuzüglich des jeweils ausgewiesenen Pfands. Grundpreise beziehen sich auf einen Liter ohne Pfand. Die Preise entsprechen der Preisliste, gültig ab {site.priceList.validFromLabel}. Die Preise gelten bei Lieferung ab drei Kästen. Hinzu kommt eine Liefergebühr von 2,50 Euro innerhalb Bayreuths und von 5 Euro bis 10 Kilometer Entfernung; für weiter entfernte Orte nennen wir sie vor der Bestellung. Für die Abholung von Leergut ohne Lieferung neuer Ware berechnen wir 5 Euro. Irrtümer, Lieferengpässe und Auslistungen vorbehalten. Diese Website dient der Information, ein Vertrag kommt erst durch Ihre Bestellung (telefonisch, per E-Mail oder als Bestellanfrage über den Warenkorb) und deren Bestätigung durch uns zustande.
      </p>

      {company.consumerDisputeStatement && (
        <>
          <h2>Verbraucherstreitbeilegung</h2>
          <p>{company.consumerDisputeStatement}</p>
        </>
      )}

      <h2>Jugendschutz</h2>
      <p>Kein Verkauf alkoholischer Getränke an Minderjährige. Bier, Wein und Sekt geben wir nicht an Personen unter 16 Jahren ab, Spirituosen nicht an Personen unter 18 Jahren.</p>

      <h2>Marken und Abbildungen</h2>
      <p>
        Die auf dieser Website genannten Marken und Produktnamen sind Eigentum der jeweiligen Hersteller. Wir führen diese Produkte als Teil unseres Sortiments. Produktabbildungen zeigen die Originalflaschen, Etikett und Ausstattung können abweichen.
      </p>

      <h2>Haftung für Links</h2>
      <p>Diese Website enthält Links zu externen Websites Dritter. Auf deren Inhalte haben wir keinen Einfluss, verantwortlich ist stets der jeweilige Anbieter.</p>
    </LegalLayout>
  );
}

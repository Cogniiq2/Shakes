import type { Metadata } from "next";
import { LegalLayout } from "@/components/sections/LegalLayout";
import { isProduction, mailto, site } from "@/lib/site";
import { company } from "@/lib/business";

const automation = company.processors.automation;

export const metadata: Metadata = {
  title: "Datenschutz",
  description: `Datenschutzhinweise der ${company.legalName}: keine Cookies, kein Tracking; Daten einer Bestellanfrage verwenden wir nur für Ihre Bestellung.`,
  alternates: { canonical: "/datenschutz/" },
};

/**
 * Beschreibt die tatsächliche technische Architektur der Website (Phase 1).
 * Kein Ersatz für eine rechtliche Prüfung – siehe docs/CLIENT-CONFIRMATION-REQUIRED.md.
 */
export default function DatenschutzPage() {
  return (
    <LegalLayout
      eyebrow="Rechtliches"
      title="Datenschutz"
      note={
        isProduction ? undefined : (
          <>
            <strong>Nur in der Vorschau sichtbar:</strong> Dieser Text beschreibt die Technik der Website zutreffend, ist aber nicht rechtlich geprüft. Vor Veröffentlichung sind der Hosting-Anbieter, der Betreiber bzw. Standort der n8n-Instanz und der E-Mail-Anbieter jeweils samt Auftragsverarbeitungsvertrag zu bestätigen und namentlich zu nennen, und der Text ist durch eine Fachperson freizugeben.
          </>
        )
      }
    >
      <h2>1. Verantwortlicher</h2>
      <address>
        <p>
          {company.legalName}, vertreten durch die Geschäftsführer {company.managingDirectors.join(" und ")}
          <br />
          {site.address.street}, {site.address.postalCode} {site.address.city}
          <br />
          Telefon: <a href={site.phone.href}>{site.phone.display}</a> · E-Mail: <a href={mailto("Datenschutz")}>{site.email}</a>
        </p>
      </address>

      <h2>2. Das Wichtigste in Kürze</h2>
      <ul>
        <li>Diese Website setzt keine Cookies und nutzt keine Analyse-, Werbe- oder Tracking-Dienste.</li>
        <li>Es gibt kein Kundenkonto und keine Online-Zahlung.</li>
        <li>Übertragen werden nur die Angaben, die Sie mit einer Bestellanfrage ausdrücklich absenden (Abschnitt 4). Suche, Filter, Vergleich, Warenkorb und Postleitzahl-Prüfung laufen ausschließlich in Ihrem Browser.</li>
        <li>Schriften, Bilder und die Preisliste werden von derselben Domain geladen, nicht von Drittanbietern.</li>
      </ul>

      <h2>3. Aufruf der Website (Hosting und Server-Logfiles)</h2>
      <p>
        Beim Aufruf der Website verarbeitet der Hosting-Anbieter technisch notwendige Verbindungsdaten, insbesondere IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse, übertragene Datenmenge sowie Angaben zu Browser und Betriebssystem. Das ist erforderlich, um die Website auszuliefern und vor Angriffen zu schützen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO, unser berechtigtes Interesse liegt im sicheren und stabilen Betrieb der Website.
      </p>
      <p>Die Website wird über das Netzwerk von Cloudflare ausgeliefert. Dabei können Daten auch auf Servern außerhalb der Europäischen Union verarbeitet werden. Mit dem Anbieter besteht ein Vertrag zur Auftragsverarbeitung einschließlich der EU-Standardvertragsklauseln.</p>

      <h2>4. Kontakt und Bestellanfrage</h2>
      <p>
        Wenn Sie uns anrufen oder eine E-Mail schreiben, verarbeiten wir Ihre Angaben (zum Beispiel Name, Telefonnummer, Adresse, Inhalt der Nachricht), um Ihre Anfrage zu beantworten oder Ihre Bestellung auszuführen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit es um eine Bestellung oder deren Vorbereitung geht, sonst Art. 6 Abs. 1 lit. f DSGVO. Wir speichern diese Daten nur so lange, wie es für die Bearbeitung und aufgrund gesetzlicher Aufbewahrungspflichten erforderlich ist.
      </p>
      <p>Der E-Mail-Assistent auf den Seiten Kontakt und Firmen &amp; Gastronomie erstellt lediglich einen Entwurf in Ihrem eigenen E-Mail-Programm. Ihre Eingaben werden dabei nicht an unseren Server übertragen. Erst wenn Sie die E-Mail selbst absenden, erhalten wir Ihre Nachricht.</p>
      <p>
        <strong>Bestellanfrage über die Website.</strong> Wenn Sie auf der Seite Bestellanfrage auf „Bestellanfrage senden“ klicken, übertragen wir verschlüsselt Ihre Angaben (Name, gegebenenfalls Firma, Lieferadresse, Telefonnummer, gegebenenfalls E-Mail-Adresse, die gewählte Zahlungsart und Ihre Nachricht) zusammen mit den ausgewählten Artikeln und Mengen an unseren Server. Dieser berechnet die Beträge und übergibt die Anfrage verschlüsselt an unseren Automatisierungsdienst ({automation.service}{automation.operator ? `, betrieben von ${automation.operator}${automation.location ? ` (Serverstandort: ${automation.location})` : ""}` : ""}), der daraus unmittelbar eine E-Mail an uns erzeugt und über unseren E-Mail-Anbieter {company.processors.email.provider} versendet. Weder auf dem Webserver noch im Automatisierungsdienst wird die Anfrage in einer Datenbank gespeichert; die Ausführungsdaten werden dort nicht aufbewahrt. Haben Sie eine E-Mail-Adresse angegeben, senden wir Ihnen über denselben Weg eine Eingangsbestätigung mit Ihren Angaben und den angefragten Artikeln an diese Adresse. Die E-Mail mit Ihren Angaben bewahren wir in unserem Postfach so lange auf, wie es für die Bearbeitung und gesetzliche Aufbewahrungspflichten erforderlich ist. Wir verwenden die Daten ausschließlich, um Ihre Bestellung zu prüfen, mit Ihnen abzustimmen und auszuführen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Die Angabe von Name, Adresse, Telefonnummer und Zahlungsart ist für die Lieferung erforderlich; ohne sie können wir die Anfrage nicht bearbeiten.
      </p>
      <p>Zum Schutz vor automatisiertem Missbrauch prüft der Server die Herkunft der Anfrage und begrenzt die Zahl der Anfragen je IP-Adresse für kurze Zeit; die IP-Adresse wird dafür nur im Arbeitsspeicher gehalten (Art. 6 Abs. 1 lit. f DSGVO).</p>
      <p>Damit eingegebene Angaben beim versehentlichen Neuladen nicht verloren gehen, hält Ihr Browser sie bis zum Schließen des Tabs im Sitzungsspeicher (Session Storage); nach dem Absenden werden sie gelöscht.</p>

      <h2>5. Speicherung im Browser (Warenkorb)</h2>
      <p>Die Website setzt keine Cookies. Beim bloßen Besuch wird nichts in Ihrem Browser gespeichert.</p>
      <p>
        Nur wenn Sie selbst einen Artikel in den Warenkorb legen, speichert Ihr Browser diese Auswahl lokal (Local Storage), damit sie beim nächsten Besuch noch vorhanden ist. Gespeichert werden ausschließlich Artikelkennung, Menge und der Preis zum Zeitpunkt des Hinzufügens. Die Daten enthalten keine Kennung zu Ihrer Person und werden nur dann an uns übertragen, wenn Sie eine Bestellanfrage absenden. Mit „Warenkorb leeren“ auf der Seite Warenkorb oder über die Einstellungen Ihres Browsers löschen Sie sie jederzeit vollständig.
      </p>
      <p>Diese Speicherung ist erforderlich, um die von Ihnen ausdrücklich gewünschte Warenkorb-Funktion bereitzustellen (§ 25 Abs. 2 Nr. 2 TDDDG). Eine Einwilligungsabfrage findet deshalb nicht statt.</p>

      <h2>6. Externe Links</h2>
      <p>Links zu Google Maps sind einfache Verweise. Daten werden erst an Google übertragen, wenn Sie einen solchen Link anklicken. Es gelten dann die Datenschutzhinweise von Google.</p>

      <p>Eine automatisierte Entscheidungsfindung einschließlich Profiling (Art. 22 DSGVO) findet nicht statt.</p>

      <h2>7. Ihre Rechte</h2>
      <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie das Recht, einer Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO zu widersprechen (Art. 15 bis 21 DSGVO).</p>
      <p>
        Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren. Für Unternehmen in Bayern ist das Bayerische Landesamt für Datenschutzaufsicht (BayLDA) in Ansbach zuständig.
      </p>
      <p>
        Für Anliegen zum Datenschutz erreichen Sie uns unter <a href={mailto("Datenschutz")}>{site.email}</a>.
      </p>
    </LegalLayout>
  );
}

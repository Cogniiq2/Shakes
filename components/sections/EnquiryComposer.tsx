"use client";

import { Check, Copy, Mail, Phone } from "lucide-react";
import { useState } from "react";
import { Field, Select, TextArea } from "@/components/ui/Form";
import { Button } from "@/components/ui/Button";
import { mailto, site } from "@/lib/site";

const TOPICS = ["Bestellung / Lieferung nach Hause", "Getränke für ein Unternehmen", "Getränke für die Gastronomie", "Veranstaltung / Feier", "Leergut", "Sonstiges"];

/**
 * E-Mail-Assistent statt Kontaktformular: Die Website hat in Phase 1 bewusst kein Formular-Backend.
 * Die Angaben bleiben im Browser und werden als Entwurf an das eigene E-Mail-Programm übergeben.
 * Es gibt daher keine „Gesendet“-Meldung – gesendet wird erst im E-Mail-Programm der Nutzerin/des Nutzers.
 */
export function EnquiryComposer({ defaultTopic = TOPICS[0] }: { defaultTopic?: string }) {
  const [topic, setTopic] = useState(defaultTopic);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [place, setPlace] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const subject = `Anfrage: ${topic}`;
  const details = [
    name.trim() && `Name: ${name.trim()}`,
    company.trim() && `Firma / Betrieb: ${company.trim()}`,
    place.trim() && `PLZ / Ort: ${place.trim()}`,
    phone.trim() && `Telefon für Rückfragen: ${phone.trim()}`,
  ].filter(Boolean) as string[];
  const body = ["Guten Tag,", "", message.trim() || "(Ihr Anliegen)", "", ...details, ...(details.length ? [""] : []), "Freundliche Grüße", name.trim()].join("\n").trimEnd() + "\n";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`An: ${site.email}\nBetreff: ${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = mailto(subject, body);
      }}
      className="grid gap-5 sm:grid-cols-2"
    >
      <Select label="Worum geht es?" options={TOPICS} value={topic} onChange={(e) => setTopic(e.target.value)} className="sm:col-span-2" />
      <Field label="Name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
      <Field label="Firma / Betrieb" optional autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={80} />
      <Field label="PLZ / Ort" autoComplete="postal-code" value={place} onChange={(e) => setPlace(e.target.value)} maxLength={60} />
      <Field label="Telefon für Rückfragen" optional type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={30} />
      <TextArea label="Ihre Nachricht" className="sm:col-span-2" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1500} placeholder="Zum Beispiel: gewünschte Getränke, Mengen, Wunschtermin" />

      <div className="sm:col-span-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" icon={<Mail />} className="w-full sm:w-auto">E-Mail-Entwurf öffnen</Button>
          <Button type="button" size="lg" variant="outline" onClick={copy} icon={copied ? <Check /> : <Copy />} className="w-full sm:w-auto">{copied ? "Text kopiert" : "Text kopieren"}</Button>
        </div>
        <p className="mt-4 text-[0.82rem] leading-relaxed text-muted" role="status" aria-live="polite">
          {copied ? `Der Text liegt in Ihrer Zwischenablage. Bitte senden Sie ihn an ${site.email}.` : ""}
        </p>
        <p className="text-[0.82rem] leading-relaxed text-muted">
          Der Entwurf öffnet sich in Ihrem eigenen E-Mail-Programm. Über diese Website wird nichts gesendet oder gespeichert, die Nachricht geht erst raus, wenn Sie sie dort abschicken. Lieber telefonisch?{" "}
          <a href={site.phone.href} className="inline-flex items-center gap-1 font-semibold tabular-nums text-ink underline underline-offset-4"><Phone className="size-3.5" aria-hidden />{site.phone.display}</a>
        </p>
      </div>
    </form>
  );
}

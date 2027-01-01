/**
 * Eingangsbestätigung an die Kundin bzw. den Kunden – nur, wenn eine E-Mail-Adresse angegeben wurde.
 * Gleiche Gestaltung wie die Inhaber-E-Mail (tabellenbasiert, Inline-Stile, keine externen Bilder oder Tracker).
 *
 * Inhalt bewusst als UNVERBINDLICHE Bestellanfrage: Der Vertrag entsteht erst mit der Bestätigung durch
 * Schake & Volz. Alle Beträge stammen aus der serverseitig berechneten Bestellung (nie aus dem Browser).
 *
 * Missbrauchsschutz: Die Adresse stammt aus dem Formular. Damit niemand über das Formular Texte mit Links an
 * Dritte schicken kann, enthält diese E-Mail die freie Nachricht NICHT, und Namens-/Adressfelder, die wie ein
 * Link aussehen, werden weggelassen. Drosselung, Honigtopf und Herkunftsprüfung gelten wie für jede Anfrage.
 */
import { formatCents, materialLabel, packLabel } from "@/lib/catalogue/format";
import { deliveryTerms, scheduleText } from "@/lib/delivery";
import { company } from "@/lib/business";
import { C, esc, SANS, SERIF } from "./email";
import { PAYMENT_METHODS, type Order } from "./model";

/** Enthält der Text etwas, das ein Mailprogramm als Link darstellen könnte? */
export const looksLikeLink = (s: string) => /(https?:|ftp:|www\.|@|\b[a-z0-9-]+\.(?:[a-z]{2,24})(?:\/|\b)(?![a-zäöüß]))/i.test(s);
const safe = (s: string) => (s && !looksLikeLink(s) ? s : "");

const eur = (c: number) => esc(formatCents(c));
const berlinDate = (iso: string) =>
  new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const payment = (o: Order) => (o.customer.payment ? PAYMENT_METHODS[o.customer.payment].label : "bitte bei der Bestätigung abstimmen");

export function customerSubject(o: Order): string {
  return `Ihre Bestellanfrage ${o.id} bei ${company.shortBrand} – noch unverbindlich`;
}

export function renderCustomerHtml(o: Order, opts: { environment: "production" | "staging" | "development" }): string {
  const c = o.customer;
  const name = safe(c.name);
  const address = [safe(c.street), safe(`${c.postalCode} ${c.city}`)].filter(Boolean);
  const fee = o.delivery.feeCents;
  const test = opts.environment !== "production";

  const rows = o.summary.lines
    .map((l, i) => {
      const v = l.variant;
      return `<tr style="background:${i % 2 ? C.paper : "#ffffff"}">
<td class="l" style="padding:12px 10px 12px 36px;border-top:1px solid ${C.line};font-family:${SANS};font-size:15px;line-height:1.35;color:${C.ink};vertical-align:top"><strong>${esc(v.name)}</strong><br><span style="font-size:12.5px;color:${C.muted}">${esc(packLabel(v))} · ${esc(materialLabel(v))} · ${eur(v.priceCents)} je ${v.unitType === "flasche" ? "Flasche" : v.unitType === "gebinde" ? "Gebinde" : "Kasten"}</span></td>
<td align="center" style="padding:12px 6px;border-top:1px solid ${C.line};font-family:${SANS};font-size:15px;font-weight:700;color:${C.bottle};vertical-align:top;white-space:nowrap">${l.qty} ×</td>
<td class="r" align="right" style="padding:12px 36px 12px 6px;border-top:1px solid ${C.line};font-family:${SANS};font-size:15px;font-weight:700;color:${C.ink};vertical-align:top;white-space:nowrap">${eur(l.goodsCents)}<br><span style="font-size:11.5px;font-weight:400;color:${C.muted}">${l.depositCents !== null ? `+ ${eur(l.depositCents)} Pfand` : "kein Pfand"}</span></td>
</tr>`;
    })
    .join("");

  const sum = (label: string, value: string, strong = false) =>
    `<tr><td style="padding:${strong ? "12px" : "5px"} 0 ${strong ? "0" : "5px"};font-family:${SANS};font-size:${strong ? 16 : 14}px;color:${strong ? C.ink : C.muted};${strong ? `border-top:2px solid ${C.bottle};font-weight:700` : ""}">${label}</td><td align="right" style="padding:${strong ? "12px" : "5px"} 0 ${strong ? "0" : "5px"};font-family:${strong ? SERIF : SANS};font-size:${strong ? 24 : 15}px;font-weight:700;color:${C.ink};white-space:nowrap;${strong ? `border-top:2px solid ${C.bottle}` : ""}">${value}</td></tr>`;
  const kv = (k: string, v: string) => `<tr><td style="padding:4px 14px 4px 0;font-family:${SANS};font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${C.muted};vertical-align:top;white-space:nowrap">${k}</td><td style="padding:4px 0;font-family:${SANS};font-size:15px;line-height:1.45;color:${C.ink}">${v}</td></tr>`;
  const tel = `tel:${company.phone.href.replace(/^tel:/, "")}`;

  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><style>@media (max-width:520px){.l{padding-left:18px!important}.r{padding-right:18px!important}.big{font-size:27px!important}}</style><title>${esc(customerSubject(o))}</title></head>
<body style="margin:0;padding:0;background:${C.stone};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">Vorgang ${esc(o.id)} · ${eur(o.totalCents)} · noch unverbindlich – wir melden uns zur Bestätigung.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.stone}"><tr><td align="center" style="padding:28px 12px">
<!--[if mso]><table role="presentation" width="620" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:620px;background:#ffffff;border-radius:16px;overflow:hidden">

<tr><td class="l r" style="background:${C.bottle};padding:26px 36px 28px">
<p style="margin:0;font-family:${SANS};font-size:13px;font-weight:700;letter-spacing:.26em;color:${C.ivory}">SCHAKE &amp; VOLZ<br><span style="font-size:10px;letter-spacing:.3em;color:${C.amber}">GETRÄNKESERVICE</span></p>
${test ? `<p style="margin:14px 0 0;font-family:${SANS};font-size:12px;font-weight:700;color:${C.amber}">TESTSYSTEM – keine echte Bestellung</p>` : ""}
<p class="big" style="margin:22px 0 0;font-family:${SERIF};font-size:31px;line-height:1.15;color:${C.ivory}">Ihre Bestellanfrage ist bei uns eingegangen.</p>
<p style="margin:10px 0 0;font-family:${SANS};font-size:14px;color:#b9c6c1">${esc(berlinDate(o.createdAt))} · Vorgang <strong style="color:${C.ivory};letter-spacing:.04em;white-space:nowrap">${esc(o.id)}</strong></p>
</td></tr>

<tr><td class="l r" style="padding:26px 36px 6px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.ink}">
<p style="margin:0 0 12px">${name ? `Guten Tag ${esc(name)},` : "Guten Tag,"}</p>
<p style="margin:0">vielen Dank für Ihre Anfrage. Hier ist Ihre Übersicht zum Nachlesen.</p>
</td></tr>

<tr><td class="l r" style="padding:14px 36px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.amberSoft};border-left:4px solid ${C.amber};border-radius:8px"><tr><td style="padding:14px 18px;font-family:${SANS};font-size:14.5px;line-height:1.55;color:${C.ink}">
<strong>Noch keine verbindliche Bestellung.</strong> Dies ist eine Eingangsbestätigung Ihrer unverbindlichen Bestellanfrage. Wir melden uns telefonisch oder per E-Mail, um Liefertermin und Betrag zu bestätigen. Erst mit unserer Bestätigung kommt ein Kaufvertrag zustande.
</td></tr></table></td></tr>

<tr><td style="padding:22px 0 0"><p class="l r" style="margin:0 0 8px;padding:0 36px;font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${C.amberDeep}">Ihre Getränke</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>

<tr><td class="l r" style="padding:6px 36px 24px;border-top:1px solid ${C.line}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${sum("Warenwert inkl. MwSt.", eur(o.summary.goodsCents))}
${sum("Pfand (bei Rückgabe erstattet)", eur(o.summary.depositCents))}
${sum(`Liefergebühr <span style="font-size:12px">(${esc(o.delivery.label)})</span>`, fee === null ? `<span style="color:${C.amberDeep}">nennen wir Ihnen</span>` : eur(fee))}
${sum(fee === null ? "Gesamt ohne Liefergebühr" : "Gesamt, voraussichtlich", eur(o.totalCents), true)}
</table></td></tr>

<tr><td class="l r" style="padding:0 36px 22px"><table role="presentation" cellpadding="0" cellspacing="0">
${kv("Zahlung", `<strong>${esc(payment(o))}</strong>`)}
${address.length ? kv("Lieferung an", address.map(esc).join("<br>")) : ""}
${kv("Liefertage", esc(scheduleText))}
</table>
${o.belowMinimum ? `<p style="margin:14px 0 0;font-family:${SANS};font-size:13.5px;line-height:1.5;color:${C.muted}">Unsere Preise gelten bei Lieferung ab ${deliveryTerms.minCrates} Kästen. Ihre Anfrage umfasst ${o.crates} ${o.crates === 1 ? "Kasten" : "Kästen"} – wir besprechen das kurz mit Ihnen.</p>` : ""}
</td></tr>

<tr><td class="l r" style="padding:20px 36px 24px;background:${C.ivory};border-top:1px solid ${C.line};font-family:${SANS};font-size:14px;line-height:1.6;color:${C.ink}">
<strong>Fragen oder ein Fehler in Ihrer Anfrage?</strong><br>
Antworten Sie einfach auf diese E-Mail oder schreiben Sie an <a href="mailto:${esc(company.email)}?subject=${encodeURIComponent(`Vorgang ${o.id}`)}" style="color:${C.bottle};font-weight:700">${esc(company.email)}</a>, Telefon <a href="${esc(tel)}" style="color:${C.bottle};font-weight:700;text-decoration:none">${esc(company.phone.display)}</a>. Bitte nennen Sie Ihre Vorgangsnummer ${esc(o.id)}.
</td></tr>

<tr><td class="l r" style="padding:18px 36px 22px;border-top:1px solid ${C.line};font-family:${SANS};font-size:11.5px;line-height:1.6;color:${C.muted}">
Preise laut Preisliste gültig ab ${esc(o.priceListValidFrom)}, inkl. MwSt. Kein Verkauf alkoholischer Getränke an Minderjährige.<br>
${esc(company.legalName)} · ${esc(company.address.street)} · ${esc(company.address.postalCode)} ${esc(company.address.city)} · ${esc(company.register.court)} ${esc(company.register.number)}<br>
Diese E-Mail wurde automatisch erstellt, weil auf unserer Website eine Bestellanfrage mit dieser Adresse abgesendet wurde. Falls Sie das nicht waren, können Sie sie ignorieren.
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`;
}

export function renderCustomerText(o: Order, opts: { environment: "production" | "staging" | "development" }): string {
  const c = o.customer;
  const name = safe(c.name);
  const address = [safe(c.street), safe(`${c.postalCode} ${c.city}`)].filter(Boolean);
  const fee = o.delivery.feeCents;
  return [
    opts.environment !== "production" ? "[TESTSYSTEM – keine echte Bestellung]\n" : "",
    name ? `Guten Tag ${name},` : "Guten Tag,",
    "",
    `Ihre Bestellanfrage ${o.id} ist bei uns eingegangen (${berlinDate(o.createdAt)}).`,
    "",
    "NOCH KEINE VERBINDLICHE BESTELLUNG: Dies ist eine Eingangsbestätigung Ihrer unverbindlichen Bestellanfrage.",
    "Wir melden uns telefonisch oder per E-Mail, um Liefertermin und Betrag zu bestätigen. Erst mit unserer",
    "Bestätigung kommt ein Kaufvertrag zustande.",
    "",
    "IHRE GETRÄNKE",
    ...o.summary.lines.map((l) => `  ${l.qty} × ${l.variant.name}, ${packLabel(l.variant)} – ${formatCents(l.goodsCents)}${l.depositCents !== null ? ` + ${formatCents(l.depositCents)} Pfand` : " (kein Pfand)"}`),
    "",
    `Warenwert inkl. MwSt.: ${formatCents(o.summary.goodsCents)}`,
    `Pfand (bei Rückgabe erstattet): ${formatCents(o.summary.depositCents)}`,
    `Liefergebühr (${o.delivery.label}): ${fee === null ? "nennen wir Ihnen" : formatCents(fee)}`,
    `${fee === null ? "Gesamt ohne Liefergebühr" : "Gesamt, voraussichtlich"}: ${formatCents(o.totalCents)}`,
    "",
    `Zahlung: ${payment(o)}`,
    ...(address.length ? [`Lieferung an: ${address.join(", ")}`] : []),
    `Liefertage: ${scheduleText}`,
    ...(o.belowMinimum ? [`Hinweis: Unsere Preise gelten bei Lieferung ab ${deliveryTerms.minCrates} Kästen – wir besprechen das kurz mit Ihnen.`] : []),
    "",
    `Fragen oder ein Fehler? Antworten Sie auf diese E-Mail oder schreiben Sie an ${company.email}, Telefon ${company.phone.display}. Bitte nennen Sie Ihre Vorgangsnummer ${o.id}.`,
    "",
    `${company.legalName} · ${company.address.street} · ${company.address.postalCode} ${company.address.city}`,
    "Diese E-Mail wurde automatisch erstellt, weil auf unserer Website eine Bestellanfrage mit dieser Adresse abgesendet wurde.",
  ].join("\n");
}

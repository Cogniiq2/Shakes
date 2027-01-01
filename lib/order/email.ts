/**
 * E-Mail an die Inhaber zu einer Bestellanfrage – HTML (tabellenbasiert, Inline-Stile, ohne externe Bilder
 * oder Schriften, damit sie in Outlook, Gmail und Apple Mail gleich aussieht) und Textfassung.
 * Jeder Wert aus dem Formular wird HTML-maskiert; Links entstehen nur aus geprüften Feldern.
 */
import { formatCents, materialLabel, packLabel } from "@/lib/catalogue/format";
import { deliveryTerms } from "@/lib/delivery";
import { PAYMENT_METHODS, type Order } from "./model";

export const C = {
  bottle: "#102a23",
  bottle700: "#1d4538",
  ink: "#151917",
  ivory: "#f6f3ed",
  paper: "#fcfbf8",
  stone: "#e8e4dc",
  line: "#ddd7cc",
  muted: "#5c605a",
  amber: "#c88a38",
  amberDeep: "#8a5918",
  amberSoft: "#f1e2c8",
};
export const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";
export const SERIF = "Georgia,'Times New Roman',serif";

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
/** Geldbeträge ohne geschütztes Leerzeichen-Problem in alten Clients */
const eur = (c: number) => esc(formatCents(c));

const berlin = (iso: string) =>
  new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

/** „Barzahlung bei Lieferung“ / „Auf Rechnung“ – „nicht angegeben“ kann nur bei Altanfragen auftreten */
const paymentLabel = (o: Order) => (o.customer.payment ? PAYMENT_METHODS[o.customer.payment].label : "nicht angegeben");

export function orderSubject(o: Order): string {
  const who = o.customer.company ? `${o.customer.name} (${o.customer.company})` : o.customer.name;
  const qty = o.crates ? `${o.crates} ${o.crates === 1 ? "Kasten" : "Kästen"}` : `${o.summary.units} Artikel`;
  return `Bestellanfrage ${o.id} · ${who} · ${qty} · ${formatCents(o.totalCents).replace(/\u00a0/g, " ")}${o.customer.payment ? ` · ${PAYMENT_METHODS[o.customer.payment].short}` : ""}`.replace(/[\r\n]+/g, " ").slice(0, 180);
}

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
const mapsHref = (o: Order) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${o.customer.street}, ${o.customer.postalCode} ${o.customer.city}`)}`;

function feeText(o: Order): string {
  return o.delivery.feeCents === null ? "auf Anfrage" : formatCents(o.delivery.feeCents);
}

function button(href: string, label: string, primary: boolean): string {
  const bg = primary ? C.amber : C.paper;
  const fg = primary ? C.ink : C.bottle;
  const border = primary ? C.amber : C.line;
  // inline-block in einer gemeinsamen Zelle: bricht auf schmalen Bildschirmen um
  return `<a href="${esc(href)}" style="display:inline-block;margin:0 6px 8px 0;background:${bg};color:${fg};border:1px solid ${border};border-radius:999px;padding:11px 20px;font-family:${SANS};font-size:14px;font-weight:700;text-decoration:none;white-space:nowrap">${esc(label)}</a>`;
}

function notice(text: string, tone: "amber" | "stone"): string {
  const bg = tone === "amber" ? C.amberSoft : C.stone;
  const bar = tone === "amber" ? C.amber : C.muted;
  return `<tr><td class="l r" style="padding:0 40px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${bg};border-left:4px solid ${bar};border-radius:8px"><tr><td style="padding:12px 16px;font-family:${SANS};font-size:14px;line-height:1.5;color:${C.ink}">${text}</td></tr></table></td></tr>`;
}

export function renderOrderHtml(o: Order, opts: { environment: "production" | "staging" | "development" }): string {
  const c = o.customer;
  const fee = o.delivery.feeCents;
  const preheader = `${c.name}, ${c.postalCode} ${c.city} · ${o.summary.lines.length} Positionen · ${formatCents(o.totalCents)}`;
  const notices: string[] = [];
  if (opts.environment !== "production") notices.push(notice(`<strong>Testsystem (${esc(opts.environment)}):</strong> Diese Anfrage stammt von der Vorschau-Website, nicht von Kundinnen und Kunden.`, "stone"));
  if (o.belowMinimum) notices.push(notice(`<strong>Unter der Mindestmenge:</strong> ${o.crates} ${o.crates === 1 ? "Kasten" : "Kästen"} angefragt – die Preise gelten bei Lieferung ab ${deliveryTerms.minCrates} Kästen. Bitte bei der Bestätigung ansprechen.`, "amber"));
  if (fee === null) notices.push(notice(`<strong>Liefergebühr klären:</strong> PLZ ${esc(c.postalCode)}${o.delivery.places.length ? ` (${esc(o.delivery.places.join(", "))})` : ""} liegt nicht im Stadtgebiet oder im Umkreis bis ${deliveryTerms.feeTable[0].upToKm} km. Die Preisliste nennt hierfür keine feste Gebühr.`, "amber"));

  const rows = o.summary.lines
    .map((l, i) => {
      const v = l.variant;
      const bg = i % 2 ? C.paper : "#ffffff";
      return `<tr style="background:${bg}">
<td class="l" style="padding:14px 12px 14px 40px;border-top:1px solid ${C.line};font-family:${SANS};font-size:15px;line-height:1.35;color:${C.ink};vertical-align:top"><strong style="font-weight:700">${esc(v.name)}</strong><br><span style="font-size:12.5px;color:${C.muted}">${esc(packLabel(v))} · ${esc(materialLabel(v))} · Art.-Nr. ${esc(v.articleNumber)}</span></td>
<td align="center" style="padding:14px 8px;border-top:1px solid ${C.line};font-family:${SANS};font-size:15px;font-weight:700;color:${C.bottle};vertical-align:top;white-space:nowrap">${l.qty} ×</td>
<td class="hide-s" align="right" style="padding:14px 8px;border-top:1px solid ${C.line};font-family:${SANS};font-size:13px;color:${C.muted};vertical-align:top;white-space:nowrap">${eur(v.priceCents)}${v.depositCents !== null ? `<br><span style="font-size:11.5px">+ ${eur(v.depositCents)} Pfand</span>` : ""}</td>
<td class="r" align="right" style="padding:14px 40px 14px 8px;border-top:1px solid ${C.line};font-family:${SANS};font-size:15px;font-weight:700;color:${C.ink};vertical-align:top;white-space:nowrap">${eur(l.goodsCents)}${l.depositCents !== null ? `<br><span style="font-size:11.5px;font-weight:400;color:${C.muted}">+ ${eur(l.depositCents)} Pfand</span>` : `<br><span style="font-size:11.5px;font-weight:400;color:${C.muted}">kein Pfand</span>`}</td>
</tr>`;
    })
    .join("");

  const total = (label: string, value: string, strong = false) =>
    `<tr><td style="padding:${strong ? "14px" : "6px"} 0 ${strong ? "0" : "6px"};font-family:${SANS};font-size:${strong ? 17 : 14}px;color:${strong ? C.ink : C.muted};${strong ? `border-top:2px solid ${C.bottle};font-weight:700` : ""}">${label}</td><td align="right" style="padding:${strong ? "14px" : "6px"} 0 ${strong ? "0" : "6px"};font-family:${strong ? SERIF : SANS};font-size:${strong ? 26 : 15}px;color:${C.ink};font-weight:700;white-space:nowrap;${strong ? `border-top:2px solid ${C.bottle}` : ""}">${value}</td></tr>`;

  const kv = (k: string, v: string) => `<tr><td style="padding:5px 16px 5px 0;font-family:${SANS};font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:${C.muted};vertical-align:top;white-space:nowrap">${k}</td><td style="padding:5px 0;font-family:${SANS};font-size:15px;line-height:1.45;color:${C.ink}">${v}</td></tr>`;

  const actions = [button(telHref(c.phone), `Anrufen: ${c.phone}`, true)];
  if (c.email) actions.push(button(`mailto:${c.email}?subject=${encodeURIComponent(`Ihre Bestellanfrage ${o.id}`)}`, "Per E-Mail antworten", false));
  actions.push(button(mapsHref(o), "Adresse in Karte", false));

  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><style>@media (max-width:520px){.l{padding-left:20px!important}.r{padding-right:20px!important}.hide-s{display:none!important}.stat{display:block!important;width:auto!important;padding:10px 20px!important}.big{font-size:28px!important}}</style><title>${esc(orderSubject(o))}</title></head>
<body style="margin:0;padding:0;background:${C.stone};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.stone}"><tr><td align="center" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="640" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 2px rgba(16,42,35,.06)">

<tr><td class="l r" style="background:${C.bottle};padding:28px 40px 30px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="font-family:${SANS};font-size:13px;font-weight:700;letter-spacing:.26em;color:${C.ivory}">SCHAKE &amp; VOLZ<br><span style="font-size:10px;letter-spacing:.3em;color:${C.amber}">GETRÄNKESERVICE</span></td>
<td align="right" style="font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:${C.amber}">Neue Bestellanfrage</td>
</tr></table>
<p class="big" style="margin:26px 0 0;font-family:${SERIF};font-size:34px;line-height:1.1;color:${C.ivory}">${esc(c.name)}${c.company ? `<br><span style="font-size:20px;color:#c9d3cf">${esc(c.company)}</span>` : ""}</p>
<p style="margin:10px 0 0;font-family:${SANS};font-size:14px;color:#b9c6c1">${esc(berlin(o.createdAt))} · Vorgang <strong style="color:${C.ivory};letter-spacing:.04em">${esc(o.id)}</strong></p>
</td></tr>

<tr><td style="padding:0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ivory};border-bottom:1px solid ${C.line}"><tr>
<td class="stat" width="33%" style="padding:18px 0 18px 40px;font-family:${SANS}"><span style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${C.muted}">Gesamtbetrag</span><br><span style="font-family:${SERIF};font-size:24px;font-weight:700;color:${C.ink}">${eur(o.totalCents)}</span></td>
<td class="stat" width="33%" style="padding:18px 12px;font-family:${SANS}"><span style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${C.muted}">Menge</span><br><span style="font-family:${SERIF};font-size:24px;font-weight:700;color:${C.ink}">${o.crates ? `${o.crates} ${o.crates === 1 ? "Kasten" : "Kästen"}` : `${o.summary.units} Art.`}</span>${o.summary.units !== o.crates && o.crates ? `<br><span style="font-size:12px;color:${C.muted}">+ ${o.summary.units - o.crates} Flaschen</span>` : ""}</td>
<td class="stat" width="33%" style="padding:18px 40px 18px 12px;font-family:${SANS}"><span style="font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${C.muted}">Liefergebühr</span><br><span style="font-family:${SERIF};font-size:24px;font-weight:700;color:${fee === null ? C.amberDeep : C.ink}">${esc(feeText(o))}</span><br><span style="font-size:12px;color:${C.muted}">${esc(o.delivery.label)}</span></td>
</tr></table></td></tr>

<tr><td style="height:24px;line-height:24px;font-size:0">&nbsp;</td></tr>
${notices.join("")}

<tr><td class="l r" style="padding:8px 40px 4px"><p style="margin:0 0 12px;font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${C.amberDeep}">Lieferung an</p>
<table role="presentation" cellpadding="0" cellspacing="0">
${kv("Name", esc(c.name))}
${c.company ? kv("Firma", esc(c.company)) : ""}
${kv("Adresse", `${esc(c.street)}<br>${esc(c.postalCode)} ${esc(c.city)}`)}
${kv("Telefon", `<a href="${esc(telHref(c.phone))}" style="color:${C.bottle};font-weight:700;text-decoration:none">${esc(c.phone)}</a>`)}
${kv("Zahlung", `<strong style="color:${C.bottle}">${esc(paymentLabel(o))}</strong>`)}
${c.email ? kv("E-Mail", `<a href="mailto:${esc(c.email)}" style="color:${C.bottle};font-weight:700;text-decoration:none">${esc(c.email)}</a>`) : kv("E-Mail", `<span style="color:${C.muted}">nicht angegeben</span>`)}
</table></td></tr>

${c.message ? `<tr><td class="l r" style="padding:20px 40px 0"><p style="margin:0 0 10px;font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${C.amberDeep}">Nachricht &amp; Lieferhinweise</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.ivory};border-radius:10px"><tr><td style="padding:16px 20px;font-family:${SERIF};font-size:17px;line-height:1.55;color:${C.ink};font-style:italic">${esc(c.message).replace(/\n/g, "<br>")}</td></tr></table></td></tr>` : ""}

<tr><td class="l r" style="padding:24px 40px 8px">${actions.join("")}</td></tr>

<tr><td style="padding:20px 0 0"><p class="l r" style="margin:0 0 10px;padding:0 40px;font-family:${SANS};font-size:11px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:${C.amberDeep}">Angefragte Getränke · ${o.summary.lines.length} ${o.summary.lines.length === 1 ? "Position" : "Positionen"}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td class="l" style="padding:0 12px 8px 40px;font-family:${SANS};font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:${C.muted}">Artikel</td><td align="center" style="padding:0 8px 8px;font-family:${SANS};font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:${C.muted}">Menge</td><td class="hide-s" align="right" style="padding:0 8px 8px;font-family:${SANS};font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:${C.muted}">Je Gebinde</td><td class="r" align="right" style="padding:0 40px 8px 8px;font-family:${SANS};font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:${C.muted}">Summe</td></tr>
${rows}
</table></td></tr>

<tr><td class="l r" style="padding:8px 40px 28px;border-top:1px solid ${C.line}"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${total("Warenwert inkl. MwSt.", eur(o.summary.goodsCents))}
${total(`Pfand${o.summary.linesWithoutDeposit ? ` <span style="font-size:12px">(${o.summary.linesWithoutDeposit} Pos. ohne Pfand)</span>` : ""}`, eur(o.summary.depositCents))}
${total(`Liefergebühr <span style="font-size:12px">(${esc(o.delivery.label)})</span>`, fee === null ? `<span style="color:${C.amberDeep}">auf Anfrage</span>` : eur(fee))}
${total(fee === null ? "Gesamt ohne Liefergebühr" : "Gesamt, voraussichtlich", eur(o.totalCents), true)}
</table></td></tr>

<tr><td class="l r" style="background:${C.ivory};padding:22px 40px 26px;border-top:1px solid ${C.line};font-family:${SANS};font-size:12.5px;line-height:1.6;color:${C.muted}">
Preise laut Preisliste gültig ab ${esc(o.priceListValidFrom)}, inkl. MwSt.; Preise gelten bei Lieferung ab ${deliveryTerms.minCrates} Kästen. Liefergebühr laut Preisliste: ${esc(deliveryTerms.city.name)} ${esc(formatCents(deliveryTerms.city.feeCents))}, bis ${deliveryTerms.feeTable[0].upToKm} km ${esc(formatCents(deliveryTerms.feeTable[0].feeCents))}, darüber auf Anfrage.<br>
<strong style="color:${C.ink}">Bestellanfrage – noch nicht bestätigt.</strong> Bitte bestätigen Sie Liefertermin und Betrag telefonisch oder per E-Mail; erst dann kommt der Vertrag zustande. Die Kundin bzw. der Kunde hat noch keine Bestätigung erhalten.
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
<p style="margin:16px 0 0;font-family:${SANS};font-size:11px;color:${C.muted}">Gesendet über das Bestellformular der Website · Vorgang ${esc(o.id)}</p>
</td></tr></table>
</body></html>`;
}

export function renderOrderText(o: Order, opts: { environment: "production" | "staging" | "development" }): string {
  const c = o.customer;
  const fee = o.delivery.feeCents;
  const lines = o.summary.lines.map((l) => `  ${l.qty} × ${l.variant.name}, ${packLabel(l.variant)}, ${materialLabel(l.variant)} (Art.-Nr. ${l.variant.articleNumber})\n      ${formatCents(l.goodsCents)}${l.depositCents !== null ? ` + ${formatCents(l.depositCents)} Pfand` : " (kein Pfand)"}`);
  return [
    opts.environment !== "production" ? `[TESTSYSTEM: ${opts.environment}]\n` : "",
    `NEUE BESTELLANFRAGE ${o.id}`,
    berlin(o.createdAt),
    "",
    "LIEFERUNG AN",
    `  ${c.name}${c.company ? ` (${c.company})` : ""}`,
    `  ${c.street}`,
    `  ${c.postalCode} ${c.city}`,
    `  Telefon: ${c.phone}`,
    `  E-Mail: ${c.email || "nicht angegeben"}`,
    `  Zahlung: ${paymentLabel(o)}`,
    "",
    ...(c.message ? ["NACHRICHT & LIEFERHINWEISE", ...c.message.split("\n").map((l) => `  ${l}`), ""] : []),
    ...(o.belowMinimum ? [`HINWEIS: ${o.crates} Kästen – Preise gelten bei Lieferung ab ${deliveryTerms.minCrates} Kästen.`, ""] : []),
    `ANGEFRAGTE GETRÄNKE (${o.summary.lines.length})`,
    ...lines,
    "",
    `Warenwert inkl. MwSt.: ${formatCents(o.summary.goodsCents)}`,
    `Pfand: ${formatCents(o.summary.depositCents)}`,
    `Liefergebühr (${o.delivery.label}): ${fee === null ? "auf Anfrage" : formatCents(fee)}`,
    `${fee === null ? "Gesamt ohne Liefergebühr" : "Gesamt, voraussichtlich"}: ${formatCents(o.totalCents)}`,
    "",
    `Preise laut Preisliste gültig ab ${o.priceListValidFrom}. Bestellanfrage – erst mit Ihrer Bestätigung verbindlich.`,
  ].join("\n");
}

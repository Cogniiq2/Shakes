#!/usr/bin/env node
/**
 * Launch-Prüfung für getraenkeservice-bayreuth.de (docs/RELEASE.md, docs/DOMAIN-MIGRATION.md). Nur lesend.
 *
 *   node scripts/launch-verify.mjs dns  [out.json]   DNS-Momentaufnahme beider Domains (NS, A/AAAA, www, MX, SPF,
 *                                                    DMARC, DKIM-Kandidaten, autodiscover) – vor und nach dem
 *                                                    Nameserver-Wechsel ausführen und mit --compare vergleichen
 *   node scripts/launch-verify.mjs compare a.json b.json   Mail-Records müssen identisch sein
 *   node scripts/launch-verify.mjs site                     HTTPS, Header, robots, Sitemap, Canonical, Redirects
 *
 * DNS über DNS-over-HTTPS (cloudflare-dns.com), damit es ohne dig und hinter einem HTTP-Proxy funktioniert.
 * DKIM: Selektoren sind anbieterabhängig; geprüft werden die üblichen Namen von IONOS und Microsoft 365. Maßgeblich
 * bleibt der vollständige Zonenexport aus IONOS – dieses Skript ersetzt ihn nicht.
 */
import fs from "node:fs";

const SITE = "getraenkeservice-bayreuth.de";
const DOMAINS = [SITE, "schakesbier.de"];
const DKIM_SELECTORS = ["s1-ionos", "s2-ionos", "s42582890", "selector1", "selector2", "default", "dkim"];

async function q(name, type) {
  const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, { headers: { accept: "application/dns-json" } });
  if (!r.ok) throw new Error(`DoH ${name} ${type}: HTTP ${r.status}`);
  const j = await r.json();
  // Typ aus der Antwort (bei CNAME-Ketten kommen mehrere Typen zurück), Name mit angeben
  const T = { 1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 15: "MX", 16: "TXT", 28: "AAAA", 33: "SRV", 257: "CAA" };
  return (j.Answer ?? []).map((x) => ({ type: T[x.type] ?? String(x.type), data: x.name.replace(/\.$/, "") === name ? x.data : `${x.data} (via ${x.name.replace(/\.$/, "")})` }));
}

async function snapshot() {
  const out = { takenAt: new Date().toISOString(), domains: {} };
  for (const d of DOMAINS) {
    const names = [
      [d, ["NS", "SOA", "A", "AAAA", "MX", "TXT", "CAA"]],
      [`www.${d}`, ["CNAME", "A", "AAAA"]],
      [`_dmarc.${d}`, ["TXT"]],
      [`autodiscover.${d}`, ["CNAME", "A"]],
      [`autoconfig.${d}`, ["CNAME", "A"]],
      [`_autodiscover._tcp.${d}`, ["SRV"]],
      ...DKIM_SELECTORS.map((s) => [`${s}._domainkey.${d}`, ["CNAME", "TXT"]]),
    ];
    const recs = {};
    for (const [name, types] of names) for (const t of types) {
      const a = await q(name, t);
      for (const x of a) { const line = `${x.type} ${x.data}`; const list = (recs[name] ??= []); if (!list.includes(line)) list.push(line); }
    }
    out.domains[d] = recs;
  }
  return out;
}

/** Mail-relevante Einträge: MX, SPF/TXT am Apex, DMARC, DKIM, autodiscover/autoconfig, SRV */
function mailView(snap) {
  const v = {};
  for (const [d, recs] of Object.entries(snap.domains)) for (const [name, list] of Object.entries(recs)) {
    const mail = /^_dmarc\.|_domainkey\.|^autodiscover\.|^autoconfig\.|^_autodiscover\./.test(name) ? list : name === d ? list.filter((r) => /^(MX|TXT) /.test(r)) : [];
    if (mail.length) v[name] = [...mail].sort();
  }
  return v;
}

async function site() {
  const O = `https://${SITE}`;
  const res = []; const ok = (n, c, i = "") => { res.push(c); console.log(c ? "PASS" : "FAIL", n, i); };
  const get = (u, init = {}) => fetch(u, { redirect: "manual", ...init });
  for (const p of ["/", "/sortiment/", "/sortiment/bier/", "/sortiment/bayreuther-hell-20x0-5l/", "/kontakt/", "/impressum/", "/datenschutz/", "/warenkorb/", "/bestellung/"]) {
    const r = await get(O + p); const html = await r.text();
    const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? "";
    const privateP = ["/warenkorb/", "/bestellung/"].includes(p);
    ok(`${p} 200`, r.status === 200, r.status);
    ok(`${p} Sicherheits-Header`, !!r.headers.get("content-security-policy") && !!r.headers.get("strict-transport-security"));
    ok(`${p} kein X-Robots-Tag`, !r.headers.get("x-robots-tag"), r.headers.get("x-robots-tag") ?? "");
    ok(`${p} Canonical`, canon === O + p, canon);
    ok(`${p} robots ${privateP ? "noindex" : "index"}`, privateP ? /noindex/.test(robots) : !/noindex/.test(robots), robots);
    ok(`${p} Kontakt-E-Mail`, html.includes("info@schakesbier.de"));
  }
  const rb = await (await get(`${O}/robots.txt`)).text();
  ok("robots.txt", /Allow: \//.test(rb) && rb.includes(`Sitemap: ${O}/sitemap.xml`));
  const locs = [...(await (await get(`${O}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  ok("Sitemap", locs.length >= 290 && locs.every((l) => l.startsWith(`${O}/`)) && !locs.some((l) => /warenkorb|bestellung|\?/.test(l)), locs.length);
  for (const [from, to] of [
    ["http://" + SITE + "/", O + "/"],
    ["https://www." + SITE + "/sortiment/bier/", O + "/sortiment/bier/"],
    ["https://schakesbier.de/", O + "/"],
    ["https://www.schakesbier.de/", O + "/"],
    ["https://schakesbier.de/kontakt-impressum/impressum-datenschutzhinweis/impressum/", O + "/impressum/"],
    ["https://schakesbier.de/merkliste/", O + "/warenkorb/"],
  ]) {
    try { const r = await get(from); ok(`Redirect ${from}`, [301, 308].includes(r.status) && r.headers.get("location") === to, `${r.status} ${r.headers.get("location")}`); }
    catch (e) { ok(`Redirect ${from}`, false, e.message); }
  }
  console.log(`${res.filter(Boolean).length}/${res.length} PASS`);
  process.exitCode = res.every(Boolean) ? 0 : 1;
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "dns") { const s = await snapshot(); const json = JSON.stringify(s, null, 2); if (a) fs.writeFileSync(a, json + "\n"); console.log(json); }
else if (cmd === "compare") {
  const [x, y] = [a, b].map((f) => mailView(JSON.parse(fs.readFileSync(f, "utf8"))));
  const keys = [...new Set([...Object.keys(x), ...Object.keys(y)])].sort();
  let diff = 0;
  for (const k of keys) { const l = JSON.stringify(x[k] ?? []), r = JSON.stringify(y[k] ?? []); if (l !== r) { diff++; console.log("DIFF", k, "\n  vorher:", l, "\n  nachher:", r); } }
  console.log(diff ? `${diff} Mail-Einträge unterschiedlich – NICHT weitermachen` : `Mail-Einträge identisch (${keys.length} Namen)`);
  process.exitCode = diff ? 1 : 0;
}
else if (cmd === "site") await site();
else { console.log("Aufruf: node scripts/launch-verify.mjs dns [out.json] | compare a.json b.json | site"); process.exitCode = 2; }

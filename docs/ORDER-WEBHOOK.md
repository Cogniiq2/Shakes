# Order requests → webhook → email to the owners

Status 2026-12-30. The Merkliste works as before. From it, customers open **/bestellung/**, enter their delivery address, phone number, optional email and company, and a message (delivery notes, special requests), and send an **order request**. The website hands it to a webhook that you configure. The webhook delivers the prepared HTML email to the owners.

## Flow

```
Browser (Merkliste in localStorage)
  └─ POST /api/bestellung/  { items: [{id, qty}], customer: {...}, website: "", startedAt }
        Cloudflare Worker (app/api/bestellung/route.ts)
        1. same-origin check, JSON only, ≤ 24 KB, honeypot, min. fill time, 5 requests / 10 min / IP per isolate
        2. full validation (lib/order/model.ts)
        3. prices, deposit, delivery fee recalculated from the catalogue (price list 01/2027) – nothing from the browser is trusted
        4. HTML + text email rendered (lib/order/email.ts)
        5. POST to ORDER_WEBHOOK_URL (lib/order/webhook.ts), 10 s timeout, signed
  ◄── 200 { ok, id: "SV-270105-K7QM" }  → thank-you screen, Merkliste cleared
      503 not configured / 502 webhook failed → visible message with phone + email, nothing the customer entered is lost
```

Nothing is stored on the web server. Personal data is not logged; on a webhook failure only the order reference and status code are logged.

## Setup (once you have the webhook URL)

Set these as **Secrets** (not plain variables, so a deploy never overwrites them and they never appear in the repository):

| Name | Required | Value |
| --- | --- | --- |
| `ORDER_WEBHOOK_URL` | yes | The https URL of your webhook (Make, n8n, Zapier, Pipedream or your own function) |
| `ORDER_WEBHOOK_SECRET` | recommended | A random string (≥ 32 characters). The website then signs every request (see below) |

Cloudflare dashboard → Workers & Pages → **shakes-preview** (staging) or **shakes** (production) → Settings → Variables and Secrets → Add → Type "Secret". Or: `npx wrangler secret put ORDER_WEBHOOK_URL --env preview`.

The change takes effect immediately, without a new build. Until the URL is set, the form shows "Das Online-Formular ist gerade nicht verfügbar" with phone and email. Staging emails carry a grey "Testsystem (staging)" banner.

## What the webhook receives

`POST` with `Content-Type: application/json`, headers `X-SV-Event: order.request`, `X-SV-Delivery` / `Idempotency-Key` = order reference, and `X-SV-Signature: sha256=<hex>` if a secret is set.

```jsonc
{
  "type": "order.request",
  "version": 1,
  "id": "SV-270105-K7QM",
  "createdAt": "2027-01-05T09:30:00.000Z",
  "environment": "production",            // or "staging"
  "email": {
    "subject": "Bestellanfrage SV-270105-K7QM · Erika Muster · 7 Kästen · 172,50 €",
    "html": "<!doctype html>…",            // ready to send, inline styles, no external images
    "text": "NEUE BESTELLANFRAGE …",       // plain-text alternative
    "replyTo": "erika.muster@example.de"   // null if the customer gave no email
  },
  "order": {
    "customer": { "name": "…", "company": "", "street": "…", "postalCode": "95444", "city": "Bayreuth", "phone": "…", "email": "…", "message": "…" },
    "items": [{ "id": "sb-5425", "articleNumber": "5425", "name": "Bayreuther Hell", "pack": "20 × 0,5 L", "quantity": 2, "unitPriceCents": 2500, "unitDepositCents": 310, "lineCents": 5000, "lineDepositCents": 620 }],
    "totals": { "goodsCents": 14700, "depositCents": 2300, "deliveryFeeCents": 250, "totalCents": 17250, "currency": "EUR" },
    "delivery": { "zone": "city", "feeCents": 250, "label": "Stadtgebiet Bayreuth", "places": ["Bayreuth"], "crates": 7, "belowMinimum": false },
    "priceListValidFrom": "01.01.2027"
  }
}
```

`deliveryFeeCents` is `null` beyond 10 km: the price list names no fee there, and the email says so clearly.

## Minimal email scenario (e.g. Make or n8n)

1. Trigger: "Custom webhook" / "Webhook" (POST, JSON).
2. Optional: check the signature (below).
3. Action "Send email" (SMTP, Microsoft 365 or Gmail):
   - To: the owners' address(es)
   - Subject: `{{email.subject}}`
   - HTML body: `{{email.html}}`, text body: `{{email.text}}`
   - Reply-To: `{{email.replyTo}}` (if set)
4. Respond with status 200 (any 2xx). Anything else shows the customer the "not delivered" message, so they can call instead.

## Verifying the signature

```js
import { createHmac, timingSafeEqual } from "node:crypto";
const expected = "sha256=" + createHmac("sha256", process.env.ORDER_WEBHOOK_SECRET).update(rawBody).digest("hex");
const ok = timingSafeEqual(Buffer.from(expected), Buffer.from(req.headers["x-sv-signature"] ?? ""));
```

## Testing on staging

1. Set `ORDER_WEBHOOK_URL` on **shakes-preview** (for a first look, a request-bin URL such as webhook.site works).
2. Put a few articles on the Merkliste → "Weiter zur Bestellanfrage" → fill in → send.
3. The bin shows the JSON. Open `email.html` in a browser to see exactly what the owners will receive.

## Known limits and recommendations

- **Rate limiting is per Worker isolate.** It stops simple floods, not a distributed attack. If spam appears, add Cloudflare Turnstile (free) to the form and verify it in the route. Not built in yet, so there is no third-party script and no cookie banner question.
- **Legal:** this is an order *request*; the contract is concluded with your confirmation (stated on the form, in the email and in the legal notice). Have the wording, and the name of the webhook/email provider in the privacy notice (data processing agreement), checked before go-live.
- `npm run build:static` (optional static export) cannot run route handlers. The order form needs the normal Workers build.

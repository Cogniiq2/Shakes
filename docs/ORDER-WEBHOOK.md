# Order requests → n8n → email to the owners (Phase 1, email only)

Status 2026-12-30. Until January the website sends **order requests** (Bestellanfragen) exclusively by email to the
owners. No database, no queue, no cron, no dashboard, no payment, no paid service. One HTTP call per request.
The queue integration (n8n + PostgreSQL) is kept as a private backup for the January ordering platform
(git tag `backup/n8n-queue-v1-2026-12-30`, commit `f8b5e3a`, never deployed).

## Flow

```
Browser: Merkliste (localStorage: article IDs + quantities) → /bestellung/ form
  └─ POST /api/bestellung/  { items: [{id, qty}], customer: {...}, website: "", startedAt }
        Cloudflare Worker (app/api/bestellung/route.ts)
        1. same-origin, JSON only, ≤ 24 KB, honeypot, min. fill time, 5 requests / 10 min / IP per isolate
        2. full validation (lib/order/model.ts)
        3. prices, deposit and delivery fee from the catalogue (price list 01/2027) – nothing from the browser
        4. existing HTML + text email rendered (lib/order/email.ts), v1 payload built
        5. ONE call to the n8n workflow "E-Mail direkt" (lib/order/webhook.ts), 25 s timeout, no retry
              n8n: Header Auth (X-SV-Webhook-Token) → "E-Mail vorbereiten" (validates, recipients only from the
              workflow) → SMTP → "SMTP-Ergebnis pruefen" → 200 only if SMTP accepted ALL recipients
```

| n8n answer | Website shows | Customer data |
| --- | --- | --- |
| 200 `ok:true` for this order number | thank-you screen with order number, Merkliste cleared | – |
| 502 `smtp_failed_or_uncertain` | "could not be delivered by email – try again later or call" | kept in the form |
| 422 `invalid_request_or_configuration` / 401 / 403 | contact fallback (configuration problem, logged with order number only) | kept |
| 404 / 5xx | "order system not reachable – try later or call" | kept |
| no answer within 25 s, connection lost | "we could not confirm delivery – it may have arrived; please call before resending" + order number | kept |

There is **no automatic retry** and **no permanent duplicate protection**. If SMTP accepted the email but the answer
was lost, sending again produces a second email (with a different order number). The form therefore asks for
confirmation before resending after an uncertain result, and the double-click guard ensures one click = one request.
SMTP acceptance is not proof of inbox delivery; check bounces/spam.

## Setup (staging first)

1. n8n: keep the old queue workflows **inactive**; import `Schake_Volz_Email_Only_staging.json`.
2. Node "Bestellanfrage empfangen": Authentication = Header Auth, new credential, header name `X-SV-Webhook-Token`,
   value = fresh random secret (`openssl rand -hex 32`). Production gets a different secret.
3. Node "E-Mail vorbereiten": `FROM` = mailbox authorised for the SMTP account (e.g. info@getraenkeservice-bayreuth.de);
   `TO` = your own **test** mailbox on staging (production: the addresses Markus and Achim confirm, max. 5, comma-separated).
   Recipients are never taken from the request.
4. Node "Bestellanfrage senden": SMTP credential (IONOS: smtp.ionos.de, port 465, SSL/TLS on, full mailbox address and
   password, certificate check on).
5. Cloudflare → Workers & Pages → **shakes-preview** → Settings → Variables and Secrets, both as type **Secret**:

| Name | Value |
| --- | --- |
| `ORDER_WEBHOOK_URL` | Production URL of the **staging** webhook node: `https://<n8n-domain>/webhook/schake-volz-email-staging-v1` (not `/webhook-test/`) |
| `ORDER_WEBHOOK_SECRET` | exactly the Header Auth value from step 2 (≥ 32 characters, no spaces) |

   Both are required. With either missing, too short or invalid, the form accepts nothing and shows phone and email
   (fail closed). Never in Git, `wrangler.jsonc`, `NEXT_PUBLIC_` variables, logs or chat.
6. Activate the staging workflow, send a request with synthetic data, expect exactly one `[TEST]` email.
7. Production only after explicit GO: production workflow with its own token and the confirmed recipients, secrets
   only on the worker **shakes**.

## Payload (v1, unchanged)

`POST`, `Content-Type: application/json; charset=utf-8`, headers `X-SV-Webhook-Token` (checked by n8n),
`X-SV-Event: order.request`, `X-SV-Delivery` = `Idempotency-Key` = order number (checked by "E-Mail vorbereiten"),
`X-SV-Signature: sha256=<hex>` (HMAC of the exact body bytes; kept for compatibility, not checked by this workflow).

```jsonc
{
  "type": "order.request", "version": 1, "id": "SV-270105-K7QM", "createdAt": "2027-01-05T09:30:00.000Z",
  "environment": "staging",                  // n8n rejects a mismatch with 422
  "email": { "subject": "Bestellanfrage SV-270105-K7QM · … · Rechnung", "html": "<!doctype html>…", "text": "…", "replyTo": "customer@… or null" },
  "customerEmail": { "to": "customer@…", "subject": "Ihre Bestellanfrage SV-… – noch unverbindlich", "html": "…", "text": "…", "replyTo": "info@schakesbier.de" },   // or null without an address
  "order": {
    "customer": { "name": "…", "company": "", "street": "…", "postalCode": "95444", "city": "Bayreuth", "phone": "…", "email": "…", "message": "…", "payment": "bar | rechnung" },
    "payment": { "method": "rechnung", "label": "Auf Rechnung" },   // required in the form: "bar" | "rechnung"
    "items": [{ "id": "sb-5425", "articleNumber": "5425", "name": "Bayreuther Hell", "brand": "Bayreuther", "pack": "20 × 0,5 L", "packaging": "Glas Mehrweg", "unitType": "kasten", "bottlesPerUnit": 20, "volumeMl": 500, "quantity": 2, "unitPriceCents": 2500, "unitDepositCents": 310, "lineCents": 5000, "lineDepositCents": 620 }],
    "totals": { "goodsCents": 14700, "depositCents": 2300, "deliveryFeeCents": 250, "totalCents": 17250, "currency": "EUR" },
    "delivery": { "zone": "city", "feeCents": 250, "label": "Stadtgebiet Bayreuth", "places": ["Bayreuth"], "crates": 7, "belowMinimum": false },
    "priceListValidFrom": "01.01.2027"
  }
}
```

## Verified 2027-01-01 (customer receipt)

Website (own Worker entry, staging build) against the new staging workflow (`n8n/`, local emulator, synthetic data):
with address → 1 owner email + 1 `[TEST]` receipt; without address → owner email only; receipt send fails → website
still 200, exactly one owner email; owner send fails → 502 and no receipt; link in the name → neutral greeting,
no free-text message in the receipt. Workflow code: tampered `to`, header injection in the subject, oversized HTML
or invalid Reply-To drop only the receipt.

## Verified 2026-12-31 (payment method, richer payload)

Real site build against the original code nodes of `schake-volz-email-staging-v1` (local emulator, synthetic data): the
workflow accepts the payload; subject ends with the payment method (`· Rechnung` / `· Bar bei Lieferung`); HTML and text
email show "Zahlung: Auf Rechnung"; headers `x-sv-webhook-token`, `x-sv-signature`, `x-sv-event`, `x-sv-delivery`,
`idempotency-key` set. The workflow only checks the envelope, so the extra fields needed no workflow change.

## Verified (2026-12-30, locally, synthetic data only)

The two supplied workflow JSONs were run with their **unchanged code nodes** (only the `TO` placeholder replaced by test
addresses, as the setup requires) behind an n8n-style Header Auth, with a file-based fake SMTP. Real website form and
route on a phone profile:

| Case | Result |
| --- | --- |
| several items, wine without deposit, postcode beyond 10 km (fee on request) | 200 after SMTP acceptance, exactly one `[TEST]` email, Reply-To = customer, recipients only from the workflow |
| double click | one request, one email |
| SMTP error (wrong credentials) | 502 → "could not be delivered", no email; resend after fix → one email |
| one of two recipients rejected | 502, no success shown |
| n8n answers after 32 s (but sends) | website stops at 25 s → "may have arrived, please call" + order number; no automatic second call; resending asks first |
| 60 items, quantity 99 | 200 |
| wrong token / staging payload to production workflow / inactive workflow | 403 → contact fallback / 422 → contact fallback / 404 → "not reachable" |
| secret missing or shorter than 32 characters | form fails closed (phone/email) |

Not verifiable here: the real n8n version/instance, Header Auth credential handling, IONOS SMTP and inbox delivery.

## Monitoring and rollback

No queue means no backlog to monitor: watch the owners' inbox and n8n's failed executions (execution data is not
saved by design, so an n8n Error Workflow without customer data is recommended to get alerted).
Rollback: remove `ORDER_WEBHOOK_URL`/`ORDER_WEBHOOK_SECRET` from the worker (form falls back to phone/email at once) or
deactivate the workflow (website then shows "not reachable").

## Known limits

- Website rate limiting is per Worker isolate (5 requests / 10 min / IP); add Cloudflare Turnstile if spam appears.
- `npm run build:static` cannot run the order route; the form needs the normal Workers build.
- Legal: order request only; the contract is concluded with the owners' confirmation. Privacy notice names n8n and the
  email provider generically; operator, location and data processing agreements must be filled in and approved.

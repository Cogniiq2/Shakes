# n8n production workflow – checklist

Goal: production orders reach the owners exactly like the staging orders that already work, but with their own
path, own secret and real recipients. **Base it on the working staging workflow** (Outlook), not on the older SMTP
JSON: the Outlook send step and its result check are then exactly what was tested.

## In n8n (works on a phone browser)

1. Open the working staging workflow → ⋯ → **Duplicate**. Name: `Schake & Volz | Produktion | E-Mail`.
2. Node **Webhook** ("Bestellanfrage empfangen"):
   - Path: `schake-volz-email-production-v1`, method POST, respond "Using 'Respond to Webhook' node".
   - Authentication: Header Auth → **create a new credential** (do not reuse the staging one):
     Name `X-SV-Webhook-Token`, Value = a new random secret, at least 32 characters, no spaces.
3. Node **E-Mail vorbereiten** (code), only these three lines:
   - `const ENV = 'production';`
   - `const TO = '…';` – the confirmed recipient address(es), comma-separated, max. 5 (**open: Q39**).
   - `const FROM = '…';` – must be the mailbox the Outlook credential is signed in with (Outlook sends as that
     account; a different FROM is ignored or rejected).
   The code adds `[TEST] ` to the subject only when `ENV === 'staging'`; production subjects are clean.
4. Outlook send node: same Outlook credential as staging, unless the owners want a different sending mailbox.
5. Result check: unchanged from staging (answers 200 only when Outlook confirmed the send, otherwise 502).
6. Workflow → Settings: Save successful executions **No**, Save failed executions **No** (no customer data kept
   in n8n), Timeout **30 s** (the website waits 25 s and then reports "uncertain" honestly).
7. **Activate** the workflow. Copy the **Production URL** of the webhook node.

## In Cloudflare (Worker `shakes`, not `shakes-preview`)

Settings → Variables and Secrets → add:

| Name | Type | Value |
| --- | --- | --- |
| `ORDER_WEBHOOK_URL` | Text | production URL from step 7 (`https://n8n.cogniiq.co/webhook/schake-volz-email-production-v1`) |
| `ORDER_WEBHOOK_SECRET` | **Secret** | the new value from step 2 |

Never paste the secret into chat, Git or a ticket.

## Test before real orders

Until the release, `TO` points to an **authorised test mailbox** (not the owners). After go-live, one real test
order from a phone (cart → address → payment → send) must produce exactly one email with all items, deposit,
delivery fee and payment method. Then set `TO` to the confirmed owner address(es).

## What the website guarantees (verified 2026-12-31)

- Prices, deposit and delivery fee are recalculated on the server from the catalogue; prices sent by the browser
  are ignored (unit test `order-handler.test.ts`).
- One call per submit, no automatic retry; double-click guard and a confirmation before re-sending after an
  unclear outcome. Header `idempotency-key` = order number.
- Success is shown only when n8n answers 2xx with `ok: true` for this order number.
- The payload carries `environment: "production"`; the production workflow rejects anything else (422).
- Redirects from the webhook URL are refused (`fetch_redirect_error`); no customer data in Worker logs (only
  order number + outcome).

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

## Customer receipt (Eingangsbestätigung) – add to staging AND production

The website now also sends a ready-made receipt email in the same call (`customerEmail`, only when the customer
entered an address). Reference versions of both workflows with the receipt branch: `n8n/schake-volz-email-staging.json`
and `n8n/schake-volz-email-production.json` (SMTP send nodes as in the originals; recipients are placeholders).
In your **Outlook** workflows, do this in each (staging first, test, then production):

1. Node **E-Mail vorbereiten**: replace the **last line** (`return [{json:{id:p.id, …}}];`) with the block that starts at
   `// Eingangsbestätigung an die Kundin/den Kunden` in the reference JSON of the same environment (copy the node's code
   from that file and keep your own `FROM`, `TO` and `ENV` lines). An invalid or tampered receipt only drops the
   receipt; the owner email is never blocked by it.
2. After **Antwort an Website**, add a **Code** node named `Eingangsbestätigung vorbereiten` with:
   ```js
   const ok = $input.first().json.ok === true;
   const c = $('E-Mail vorbereiten').first().json.customer;
   return ok && c ? [{ json: c }] : [];
   ```
   It runs only after the website already has its answer and only if the owner email was confirmed.
3. **Duplicate your Outlook send node** (the one that sends the owner email), rename it `Eingangsbestätigung senden`,
   connect it after the new Code node. In the copy, make sure every field reads from the **current item**:
   To `{{ $json.to }}`, Subject `{{ $json.subject }}`, Body `{{ $json.html }}` (HTML), Reply-To `{{ $json.replyTo }}`
   if the node offers it. If a field refers to `$('E-Mail vorbereiten')…`, change it to `$json…` – otherwise the copy
   would send the owner email a second time.
4. In the copy: Settings → **On Error: Continue** and **Retry On Fail: off**. Also check Retry On Fail is **off** on the
   original owner send node (an automatic retry could send the owner email twice).
5. Save. Test on staging: one order with an email address (owner email + `[TEST]` receipt), one without (owner email
   only).

What happens if the receipt fails: nothing for the owners or the website – the owner email was already sent and the
website already answered. The failed receipt is not retried and does not appear in n8n (execution data is not saved).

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

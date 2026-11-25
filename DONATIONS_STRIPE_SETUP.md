# Stripe donations setup

Secure one-time and **monthly** donations use Stripe Checkout + Supabase Edge Functions.

## Already configured

| Item | Value |
|------|--------|
| Stripe product | `prod_VglYcmHUQqnaIM` (JPM Foundation Donation) |
| Checkout function | `create-donation-checkout` |
| Webhook function | `stripe-webhook` |
| Webhook endpoint | `we_1UfO6ZENMiJlBcDDuqlz9piG` → `…/functions/v1/stripe-webhook` |
| Events | `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `invoice.payment_succeeded`, `invoice.payment_failed` |
| Site URL | `https://jpmfoundation.com` |

Database: `donations` has Stripe fields; anonymous INSERT is revoked. Paid rows are written only by the webhook (service role).

## Required: set Stripe secret key

Edge Functions need a Stripe **secret** or **restricted** API key (never put this in `VITE_*` vars).

1. Open [Stripe API keys](https://dashboard.stripe.com/apikeys) for **J PHEOBE MUZEI FOUNDATION INTERNATIONAL**.
2. Create a restricted key with permission to create Checkout Sessions, read Products, and read Subscriptions/Invoices.
3. Run:

```bash
export SUPABASE_ACCESS_TOKEN=your_supabase_access_token
supabase secrets set STRIPE_SECRET_KEY=rk_live_... --project-ref tvsdkupxiwgcuneuzigf
```

Or use the helper after adding `STRIPE_SECRET_KEY=...` to `.env`:

```bash
node scripts/set-stripe-secret.mjs
```

4. Confirm checkout:

```bash
curl -sS https://tvsdkupxiwgcuneuzigf.supabase.co/functions/v1/create-donation-checkout \
  -H "apikey: $VITE_SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"donor_name":"Test","donor_email":"you@example.com","amount":25,"tier":"healthcare","frequency":"one_time"}'
```

You should get `{ "url": "https://checkout.stripe.com/..." }`.

## Donor flow

1. Choose cause → One-time or Monthly → amount → name/email.
2. Site calls `create-donation-checkout` and redirects to Stripe.
3. After payment, Stripe webhook inserts a `payment_status=paid` row.
4. Monthly renewals create additional rows via `invoice.payment_succeeded`.

## Invoices, receipts, and reminders

Configured in Checkout + webhooks:

| Feature | Behavior |
|---------|----------|
| Receipts | One-time Checkout sets `payment_intent_data.receipt_email`. Charge receipt URL stored on `donations.receipt_url`. |
| Invoices | One-time Checkout enables `invoice_creation`. Monthly gifts use Stripe subscription invoices. Hosted + PDF URLs stored. |
| Failed-payment reminders | Webhook `invoice.payment_failed` re-sends / logs invoice pay link and increments `reminder_count`. |
| Renewal reminders | Webhook `invoice.upcoming` logs upcoming renewals. Also enable Stripe Dashboard emails below. |
| Donor portal | https://billing.stripe.com/p/login/eVq9ATaZkfao7WmaosdUY00 |

### Turn on Stripe Dashboard emails (required for best delivery)

In [Subscriptions and emails](https://dashboard.stripe.com/settings/billing/automatic) / [Revenue recovery emails](https://dashboard.stripe.com/revenue_recovery/emails):

1. Successful payments / invoice receipts
2. Failed payment notifications
3. Upcoming renewal reminders
4. Expiring card notifications

Link recovery emails to the Stripe-hosted Customer Portal.

## Local success/cancel URLs

For local testing, temporarily set:

```bash
supabase secrets set SITE_URL=http://localhost:5173 --project-ref tvsdkupxiwgcuneuzigf
```

Switch back to `https://jpmfoundation.com` before production use.

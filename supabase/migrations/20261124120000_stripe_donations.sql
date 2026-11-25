BEGIN;

-- Stripe payment tracking on donations
ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS payment_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'usd',
  ADD COLUMN IF NOT EXISTS frequency text NOT NULL DEFAULT 'one_time',
  ADD COLUMN IF NOT EXISTS stripe_checkout_session_id text,
  ADD COLUMN IF NOT EXISTS stripe_payment_intent_id text,
  ADD COLUMN IF NOT EXISTS stripe_subscription_id text,
  ADD COLUMN IF NOT EXISTS stripe_invoice_id text,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS donations_stripe_checkout_session_id_uidx
  ON public.donations (stripe_checkout_session_id)
  WHERE stripe_checkout_session_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS donations_stripe_invoice_id_uidx
  ON public.donations (stripe_invoice_id)
  WHERE stripe_invoice_id IS NOT NULL;

ALTER TABLE public.donations
  DROP CONSTRAINT IF EXISTS donations_payment_status_check;
ALTER TABLE public.donations
  ADD CONSTRAINT donations_payment_status_check
  CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded'));

ALTER TABLE public.donations
  DROP CONSTRAINT IF EXISTS donations_frequency_check;
ALTER TABLE public.donations
  ADD CONSTRAINT donations_frequency_check
  CHECK (frequency IN ('one_time', 'monthly'));

-- Stop public/anonymous direct inserts (payments come from Edge Functions / service role only)
DROP POLICY IF EXISTS submit_donation ON public.donations;

REVOKE INSERT ON public.donations FROM PUBLIC, anon, authenticated;
DO $$
DECLARE
  cols text;
BEGIN
  SELECT string_agg(quote_ident(column_name), ',') INTO cols
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'donations';
  IF cols IS NOT NULL THEN
    EXECUTE format(
      'REVOKE INSERT (%s) ON public.donations FROM PUBLIC, anon, authenticated',
      cols
    );
  END IF;
END $$;

-- Admins can still read/update/delete via existing is_site_admin policies
GRANT SELECT, UPDATE, DELETE ON public.donations TO authenticated;

COMMIT;

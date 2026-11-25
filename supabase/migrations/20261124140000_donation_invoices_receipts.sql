BEGIN;

ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS receipt_url text,
  ADD COLUMN IF NOT EXISTS hosted_invoice_url text,
  ADD COLUMN IF NOT EXISTS invoice_pdf_url text,
  ADD COLUMN IF NOT EXISTS last_reminder_at timestamptz,
  ADD COLUMN IF NOT EXISTS reminder_count integer NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.donation_email_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id uuid REFERENCES public.donations(id) ON DELETE SET NULL,
  stripe_invoice_id text,
  stripe_checkout_session_id text,
  event_type text NOT NULL,
  recipient_email text,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT donation_email_events_type_check CHECK (
    event_type IN (
      'receipt_sent',
      'invoice_sent',
      'invoice_finalized',
      'payment_failed_reminder',
      'renewal_reminder',
      'portal_link'
    )
  )
);

CREATE INDEX IF NOT EXISTS donation_email_events_created_at_idx
  ON public.donation_email_events (created_at DESC);

ALTER TABLE public.donation_email_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.donation_email_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.donation_email_events TO authenticated;

DROP POLICY IF EXISTS admin_read_donation_emails ON public.donation_email_events;
CREATE POLICY admin_read_donation_emails ON public.donation_email_events
  FOR SELECT TO authenticated
  USING ((SELECT public.is_site_admin()));

COMMIT;

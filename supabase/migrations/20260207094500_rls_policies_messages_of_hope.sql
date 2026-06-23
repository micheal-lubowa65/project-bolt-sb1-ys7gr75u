-- Enable Row Level Security and add policies for messages_of_hope
BEGIN;

-- Enable RLS on the table
ALTER TABLE IF EXISTS public.messages_of_hope
  ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to INSERT messages (they'll be created with display = false by default)
CREATE POLICY IF NOT EXISTS allow_insert_messages_of_hope
  ON public.messages_of_hope
  FOR INSERT
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow SELECT only for messages marked display = true (public testimonials)
CREATE POLICY IF NOT EXISTS allow_select_displayed_messages_of_hope
  ON public.messages_of_hope
  FOR SELECT
  USING (display = true);

-- Restrict UPDATE/DELETE to server-side service role (use admin server key or run from trusted server)
-- NOTE: client-side admin actions should be performed via a server endpoint using the service_role key
CREATE POLICY IF NOT EXISTS allow_update_delete_service_role
  ON public.messages_of_hope
  FOR UPDATE, DELETE
  USING (auth.role() = 'service_role');

COMMIT;

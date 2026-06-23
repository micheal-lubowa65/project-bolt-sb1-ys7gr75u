-- Add message_type and display columns to messages_of_hope
BEGIN;

ALTER TABLE IF EXISTS public.messages_of_hope
  ADD COLUMN IF NOT EXISTS message_type text;

ALTER TABLE IF EXISTS public.messages_of_hope
  ADD COLUMN IF NOT EXISTS display boolean DEFAULT false NOT NULL;

COMMIT;

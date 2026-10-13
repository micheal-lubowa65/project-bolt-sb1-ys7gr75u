BEGIN;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
CREATE TABLE IF NOT EXISTS private.site_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);
ALTER TABLE private.site_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON private.site_admins FROM PUBLIC, anon, authenticated;

-- Explicitly approved existing accounts; new signups do not become admins.
INSERT INTO private.site_admins(user_id)
SELECT id FROM auth.users WHERE id IN (
  'bed10572-358b-4b2a-b745-07e6bcd1665e'::uuid,
  'f2d07a16-67fb-4639-9b5f-0e4882c60e3a'::uuid,
  'ad4c5e0f-56ab-4866-aa43-03b6351c080c'::uuid
) ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_site_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM private.site_admins WHERE user_id = (SELECT auth.uid())); $$;
REVOKE ALL ON FUNCTION public.is_site_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_site_admin() TO anon, authenticated;

-- Remove older permissive policies so they cannot override the new restrictions.
DO $$ DECLARE p record; BEGIN
  FOR p IN SELECT schemaname, tablename, policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('contacts','donations','messages_of_hope','blogs')
  LOOP EXECUTE format('DROP POLICY %I ON %I.%I', p.policyname, p.schemaname, p.tablename); END LOOP;
END $$;

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages_of_hope ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages_of_hope ALTER COLUMN display SET DEFAULT false;

REVOKE ALL ON public.contacts, public.donations, public.messages_of_hope, public.blogs FROM PUBLIC, anon, authenticated;
-- Revoke existing column grants as well as table grants.
DO $$ DECLARE t text; cols text; BEGIN
  FOREACH t IN ARRAY ARRAY['contacts','donations','messages_of_hope','blogs'] LOOP
    SELECT string_agg(quote_ident(column_name), ',') INTO cols FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = t;
    EXECUTE format('REVOKE SELECT (%s), INSERT (%s), UPDATE (%s), REFERENCES (%s) ON public.%I FROM PUBLIC, anon, authenticated', cols, cols, cols, cols, t);
  END LOOP;
END $$;

GRANT INSERT(name,email,phone,subject,message) ON public.contacts TO anon, authenticated;
GRANT INSERT(donor_name,donor_email,amount,tier,message) ON public.donations TO anon, authenticated;
GRANT INSERT(name,email,message,message_type) ON public.messages_of_hope TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contacts, public.donations, public.messages_of_hope TO authenticated;
GRANT SELECT ON public.blogs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.blogs TO authenticated;

CREATE POLICY submit_contact ON public.contacts FOR INSERT TO anon, authenticated
  WITH CHECK (length(btrim(name)) > 0 AND length(btrim(email)) > 0 AND length(btrim(subject)) > 0 AND length(btrim(message)) > 0);
CREATE POLICY submit_donation ON public.donations FOR INSERT TO anon, authenticated
  WITH CHECK (length(btrim(donor_name)) > 0 AND length(btrim(donor_email)) > 0 AND amount > 0 AND length(btrim(tier)) > 0);
CREATE POLICY submit_hope ON public.messages_of_hope FOR INSERT TO anon, authenticated
  WITH CHECK (display = false AND length(btrim(name)) > 0 AND length(btrim(message)) > 0 AND (message_type IS NULL OR message_type IN ('Donor','Beneficiary')));

DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['contacts','donations','messages_of_hope'] LOOP
    EXECUTE format('CREATE POLICY admin_read ON public.%I FOR SELECT TO authenticated USING ((SELECT public.is_site_admin()))', t);
    EXECUTE format('CREATE POLICY admin_update ON public.%I FOR UPDATE TO authenticated USING ((SELECT public.is_site_admin())) WITH CHECK ((SELECT public.is_site_admin()))', t);
    EXECUTE format('CREATE POLICY admin_delete ON public.%I FOR DELETE TO authenticated USING ((SELECT public.is_site_admin()))', t);
  END LOOP;
END $$;

CREATE POLICY published_blogs ON public.blogs FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY admin_blogs ON public.blogs FOR ALL TO authenticated
  USING ((SELECT public.is_site_admin())) WITH CHECK ((SELECT public.is_site_admin()));

-- Public testimonials omit email and only return approved records.
CREATE OR REPLACE FUNCTION public.get_public_messages_of_hope()
RETURNS TABLE(id uuid, name text, message text, message_type text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT m.id, m.name, m.message, m.message_type, m.created_at
FROM public.messages_of_hope m WHERE m.display = true ORDER BY m.created_at DESC; $$;
REVOKE ALL ON FUNCTION public.get_public_messages_of_hope() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_messages_of_hope() TO anon, authenticated;

-- Keep public image delivery, but restrict uploads and changes to approved admins.
DO $$ DECLARE p record; BEGIN
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname='storage' AND tablename='objects'
    AND (coalesce(qual,'') LIKE '%blog_images%' OR coalesce(with_check,'') LIKE '%blog_images%')
  LOOP EXECUTE format('DROP POLICY %I ON storage.objects',p.policyname); END LOOP;
END $$;
CREATE POLICY admin_blog_images ON storage.objects FOR ALL TO authenticated
  USING (bucket_id='blog_images' AND (SELECT public.is_site_admin()))
  WITH CHECK (bucket_id='blog_images' AND (SELECT public.is_site_admin()));

COMMIT;

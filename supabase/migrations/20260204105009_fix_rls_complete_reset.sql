/*
  # Complete RLS Policy Reset

  ## Changes
  - Drop ALL existing policies on all tables
  - Recreate simple, permissive INSERT policies
  - Ensure anonymous users can submit forms without restrictions

  ## Security
  - Public can insert to contacts, messages_of_hope, and donations
  - Authenticated users can insert to blogs
  - No read policies to prevent data leakage
*/

-- Drop ALL existing policies
DROP POLICY IF EXISTS "Allow public to insert contacts" ON contacts;
DROP POLICY IF EXISTS "Allow public to insert messages of hope" ON messages_of_hope;
DROP POLICY IF EXISTS "Allow public to insert donations" ON donations;
DROP POLICY IF EXISTS "Allow authenticated users to insert blogs" ON blogs;
DROP POLICY IF EXISTS "Anyone can read published blogs" ON blogs;
DROP POLICY IF EXISTS "Authenticated users can read all blogs" ON blogs;

-- Contacts table policies
CREATE POLICY "Enable insert for anon and authenticated users"
  ON contacts
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Messages of hope table policies
CREATE POLICY "Enable insert for anon and authenticated users"
  ON messages_of_hope
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Donations table policies
CREATE POLICY "Enable insert for anon and authenticated users"
  ON donations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Blogs table policies
CREATE POLICY "Enable read for published blogs"
  ON blogs
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Enable read all for authenticated users"
  ON blogs
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Enable insert for authenticated users"
  ON blogs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

/*
  # Improve RLS Policy Security

  1. Changes
    - Update contacts table policies to validate required fields
    - Update messages_of_hope table policies to validate required fields
    - Update donations table policies to validate required fields
    - Update blogs table policies to restrict to authenticated users only and validate fields
  
  2. Security
    - Ensure all required fields are provided and not empty
    - Restrict blog creation to authenticated users only
    - Add proper validation to prevent spam and malicious data
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Allow public to submit contact forms" ON contacts;
DROP POLICY IF EXISTS "Allow public to submit messages of hope" ON messages_of_hope;
DROP POLICY IF EXISTS "Anyone can submit donation record" ON donations;
DROP POLICY IF EXISTS "Anyone can insert blogs via admin page" ON blogs;
DROP POLICY IF EXISTS "Anyone can read published blogs" ON blogs;

-- Contacts table: Public form with field validation
CREATE POLICY "Public can submit valid contact forms"
  ON contacts
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    name IS NOT NULL AND 
    trim(name) != '' AND
    email IS NOT NULL AND 
    trim(email) != '' AND
    subject IS NOT NULL AND 
    trim(subject) != '' AND
    message IS NOT NULL AND 
    trim(message) != ''
  );

-- Messages of hope table: Public form with field validation
CREATE POLICY "Public can submit valid messages of hope"
  ON messages_of_hope
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    name IS NOT NULL AND 
    trim(name) != '' AND
    message IS NOT NULL AND 
    trim(message) != ''
  );

-- Donations table: Public form with field validation
CREATE POLICY "Public can submit valid donation records"
  ON donations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    donor_name IS NOT NULL AND 
    trim(donor_name) != '' AND
    donor_email IS NOT NULL AND 
    trim(donor_email) != '' AND
    amount IS NOT NULL AND 
    amount > 0 AND
    tier IS NOT NULL AND 
    trim(tier) != ''
  );

-- Blogs table: Restrict to authenticated users only with field validation
CREATE POLICY "Authenticated users can create valid blogs"
  ON blogs
  FOR INSERT
  TO authenticated
  WITH CHECK (
    title IS NOT NULL AND 
    trim(title) != '' AND
    slug IS NOT NULL AND 
    trim(slug) != '' AND
    excerpt IS NOT NULL AND 
    trim(excerpt) != '' AND
    content IS NOT NULL AND 
    trim(content) != ''
  );

-- Blogs table: Anyone can read published blogs
CREATE POLICY "Anyone can read published blogs"
  ON blogs
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

-- Blogs table: Authenticated users can read all blogs (for admin page)
CREATE POLICY "Authenticated users can read all blogs"
  ON blogs
  FOR SELECT
  TO authenticated
  USING (true);

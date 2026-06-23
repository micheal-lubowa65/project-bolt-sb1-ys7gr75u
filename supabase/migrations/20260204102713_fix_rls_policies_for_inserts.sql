/*
  # Fix RLS Policies for Form Submissions

  ## Changes
  - Drop existing restrictive INSERT policies
  - Create new simplified INSERT policies that allow data submission
  - Keep validation at application level, not RLS level
  - Ensure anonymous users can submit forms

  ## Security
  - Public can insert to contacts, messages_of_hope, and donations tables
  - Authenticated users can insert to blogs table
  - No read access to prevent data leakage
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Public can submit valid contact forms" ON contacts;
DROP POLICY IF EXISTS "Public can submit valid messages of hope" ON messages_of_hope;
DROP POLICY IF EXISTS "Public can submit valid donation records" ON donations;
DROP POLICY IF EXISTS "Authenticated users can create valid blogs" ON blogs;

-- Create new simplified INSERT policies for contacts
CREATE POLICY "Allow public to insert contacts"
  ON contacts
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create new simplified INSERT policies for messages_of_hope
CREATE POLICY "Allow public to insert messages of hope"
  ON messages_of_hope
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create new simplified INSERT policies for donations
CREATE POLICY "Allow public to insert donations"
  ON donations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create new simplified INSERT policies for blogs (authenticated only)
CREATE POLICY "Allow authenticated users to insert blogs"
  ON blogs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

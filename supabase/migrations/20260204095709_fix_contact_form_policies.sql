/*
  # Fix Contact Form RLS Policies

  1. Changes
    - Drop existing policies on contacts and messages_of_hope tables
    - Create new policies that properly allow anonymous users to insert contact forms
    - These are public forms, so we allow inserts from both anonymous and authenticated users
  
  2. Security
    - Allow INSERT for anonymous and authenticated users
    - This is appropriate for public contact forms
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can submit contact form" ON contacts;
DROP POLICY IF EXISTS "Anyone can submit message of hope" ON messages_of_hope;

-- Create new policies for contacts table
CREATE POLICY "Allow public to submit contact forms"
  ON contacts
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Create new policies for messages_of_hope table
CREATE POLICY "Allow public to submit messages of hope"
  ON messages_of_hope
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

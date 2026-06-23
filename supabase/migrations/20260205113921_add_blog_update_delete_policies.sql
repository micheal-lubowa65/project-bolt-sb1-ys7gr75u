/*
  # Add Update and Delete Policies for Blogs

  ## Changes
  - Add UPDATE policy for authenticated users on blogs table
  - Add DELETE policy for authenticated users on blogs table

  ## Security
  - Only authenticated users can update blogs
  - Only authenticated users can delete blogs
  - These policies allow admin users to manage blog content through the admin dashboard
*/

-- Add UPDATE policy for blogs
CREATE POLICY "Enable update for authenticated users"
  ON blogs
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add DELETE policy for blogs
CREATE POLICY "Enable delete for authenticated users"
  ON blogs
  FOR DELETE
  TO authenticated
  USING (true);

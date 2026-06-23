/*
  # Add phone field to contacts table

  1. Changes
    - Add `phone` column to `contacts` table
      - Type: text
      - Optional field (nullable)
      - Stores phone number with country code (e.g., +256 XXX XXX XXX)
  
  2. Notes
    - This field will store international phone numbers with country code prefix (+)
    - Field is optional to maintain backward compatibility
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'contacts' AND column_name = 'phone'
  ) THEN
    ALTER TABLE contacts ADD COLUMN phone text;
  END IF;
END $$;
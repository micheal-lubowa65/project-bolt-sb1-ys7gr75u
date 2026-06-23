# Troubleshooting Form Submission Issues

## RLS Policy Errors Fixed

All RLS policies have been completely reset and simplified. The database is now configured to accept form submissions from anonymous users.

## Steps to Resolve the Error

If you're still seeing "new row violates row-level security policy" errors, follow these steps:

### 1. Clear Browser Cache and Storage
The browser might be caching old session data or tokens.

**Option A: Hard Refresh**
- Windows/Linux: Press `Ctrl + Shift + R`
- Mac: Press `Cmd + Shift + R`

**Option B: Clear Site Data (Recommended)**
1. Open browser DevTools (F12)
2. Go to "Application" tab (Chrome) or "Storage" tab (Firefox)
3. Click "Clear site data" or "Clear storage"
4. Refresh the page

### 2. Check Browser Console
Open DevTools (F12) and check the Console tab. You should see:
```
✅ Supabase client initialized successfully
Supabase URL: https://tvsdkupxiwgcuneuzigf.supabase.co
Anon Key (first 20 chars): eyJhbGciOiJIUzI1NiIs...
```

If you see this, the client is configured correctly.

### 3. Submit a Test Form
Try submitting the contact form with:
- Name: `Test User`
- Email: `test@example.com`
- Subject: `Test`
- Message: `Testing form submission`

### 4. Check for Detailed Errors
If the submission fails, the console will now show detailed error information:
```javascript
{
  message: "error message",
  details: "detailed information",
  hint: "suggestion for fixing",
  code: "error code"
}
```

### 5. Verify Database Connection
Open browser console and run:
```javascript
// This should show the Supabase client object
console.log(window);
```

## Common Issues and Solutions

### Issue: "Credentials not configured"
**Solution:** Restart the dev server
```bash
# Stop the server (Ctrl+C)
npm run dev
```

### Issue: Forms work in SQL but not in browser
**Solution:**
1. Clear browser storage (see step 1)
2. Check that you're using the anonymous/anon key, not service role key
3. Verify the URL in browser matches your Supabase project URL

### Issue: Network errors
**Solution:**
1. Check internet connection
2. Verify Supabase project is active at https://supabase.com/dashboard
3. Check if project is paused (free tier projects pause after inactivity)

### Issue: CORS errors
**Solution:** The Supabase client automatically handles CORS. If you see CORS errors:
1. Verify you're using the correct Supabase URL
2. Check that the anon key matches your project

## Database Status

All tables are configured with the following RLS policies:

**Contacts Table:**
- ✅ INSERT allowed for anon and authenticated users
- ✅ WITH CHECK (true) - no restrictions

**Messages of Hope Table:**
- ✅ INSERT allowed for anon and authenticated users
- ✅ WITH CHECK (true) - no restrictions

**Donations Table:**
- ✅ INSERT allowed for anon and authenticated users
- ✅ WITH CHECK (true) - no restrictions

**Blogs Table:**
- ✅ INSERT allowed for authenticated users only
- ✅ SELECT allowed for everyone (published blogs only)

## Manual Database Test

To verify the database is working, you can run this SQL query in your Supabase dashboard:

```sql
-- Test insert
INSERT INTO contacts (name, email, subject, message)
VALUES ('Manual Test', 'manual@test.com', 'Testing', 'This is a manual test')
RETURNING *;

-- View the data
SELECT * FROM contacts ORDER BY created_at DESC LIMIT 5;

-- Clean up test data
DELETE FROM contacts WHERE email = 'manual@test.com';
```

## Still Having Issues?

If you've tried all the above steps and still getting errors:

1. **Share the exact error message** from the browser console
2. **Share the error details** object that's logged
3. **Check if the error occurs** immediately or after a delay
4. **Try a different browser** to rule out browser-specific issues

## Contact Information

The forms are configured to save to:
- Contact submissions → `contacts` table
- Messages of hope → `messages_of_hope` table
- Donations → `donations` table
- Blog posts → `blogs` table (requires authentication)

All data can be viewed in your Supabase dashboard at:
https://supabase.com/dashboard → Your Project → Database → Tables

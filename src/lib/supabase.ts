import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

let supabase: SupabaseClient;

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
    global: {
      headers: {
        'X-Client-Info': 'jpm-foundation-web'
      }
    }
  });
  console.log('✅ Supabase client initialized successfully');
  console.log('Supabase URL:', supabaseUrl);
  console.log('Anon Key (first 20 chars):', supabaseAnonKey.substring(0, 20) + '...');
} else {
  supabase = createClient('https://placeholder.supabase.co', 'placeholder-key');
  console.error('❌ Supabase credentials not configured. Database features will not work.');
  console.error('Missing:', {
    url: !supabaseUrl,
    key: !supabaseAnonKey
  });
}

export { supabase };

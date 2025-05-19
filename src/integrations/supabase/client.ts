
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

// Ensure we have the environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Check your .env file.');
}

// Configure the Supabase client with explicit options
export const supabase = createClient<Database>(
  supabaseUrl!,
  supabaseAnonKey!,
  {
    auth: {
      storage: localStorage,
      persistSession: true,
      autoRefreshToken: true,
      debug: import.meta.env.DEV, // Enable debug logs in development only
    },
    global: {
      headers: {
        'x-application-name': 'benevis-app',
      },
    },
    db: {
      schema: 'public',
    },
    realtime: {
      timeout: 30000, // 30 seconds timeout
      params: {
        eventsPerSecond: 5,
      },
    },
  }
);

// Simple connection test for startup
export const testSupabaseConnection = async () => {
  try {
    console.log('Testing connection to Supabase...');
    const { data, error } = await supabase
      .from('products')
      .select('count', { count: 'exact', head: true });

    if (error) {
      console.error('Error connecting to Supabase:', error);
      return false;
    }

    console.log('Connection to Supabase established successfully!');
    return true;
  } catch (error) {
    console.error('Unexpected error when connecting to Supabase:', error);
    return false;
  }
};

// Deprecate the old lib/supabase.ts client
// We will mark the old client file as deprecated

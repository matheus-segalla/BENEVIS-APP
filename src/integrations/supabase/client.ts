
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

// Create Supabase client with proper error handling
const createSupabaseClient = () => {
  try {
    // Validate environment variables
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://dkonbuwqohdacjtzampm.supabase.co';
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrb25idXdxb2hkYWNqdHphbXBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU0NTU0NDksImV4cCI6MjA2MTAzMTQ0OX0.yVnV5XBkfcisZUGbFXDSaBZn8dfHWA-Lmlvy721wU4M';
    
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Variáveis de ambiente do Supabase não estão configuradas');
    }
    
    return createClient<Database>(
      supabaseUrl,
      supabaseAnonKey,
      {
        auth: {
          storage: localStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce'
        },
        global: {
          // Add timeouts to avoid hanging requests
          fetch: (url, options) => {
            const fetchOptions = {
              ...options,
              // Add timeout signal
              signal: AbortSignal.timeout(30000), // 30 second timeout
            };
            return fetch(url, fetchOptions);
          }
        }
      }
    );
  } catch (error) {
    console.error('Erro ao criar cliente Supabase:', error);
    throw error;
  }
};

// Export a single instance of the Supabase client
export const supabase = createSupabaseClient();

// Export the connection test function that uses the single instance
export { testSupabaseConnection } from './connectionManager';

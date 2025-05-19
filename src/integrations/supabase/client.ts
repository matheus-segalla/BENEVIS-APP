
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

// Enhanced error handling for client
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

export const supabase = createSupabaseClient();

// Original function with enhanced error handling
export const testSupabaseConnection = async () => {
  try {
    console.log('Testando conexão com o Supabase...');
    
    // Use a timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Timeout ao conectar no Supabase')), 10000);
    });
    
    // Actual connection test
    const connectionPromise = supabase
      .from('products')
      .select('*')
      .limit(1);
      
    // Race the promises
    const { error } = await Promise.race([connectionPromise, timeoutPromise]) as any;

    if (error) {
      console.error('Erro ao conectar no Supabase:', error);
      return false;
    }

    console.log('Conexão com o Supabase estabelecida com sucesso!');
    return true;
  } catch (error) {
    console.error('Erro inesperado ao conectar no Supabase:', error);
    return false;
  }
};

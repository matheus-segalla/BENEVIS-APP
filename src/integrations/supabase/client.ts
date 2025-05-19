
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

// Enhanced error handling for client
const createSupabaseClient = () => {
  try {
    // Validate environment variables
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL!;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!;
    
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
    // Return a minimal mock client that will gracefully fail
    // This prevents app crashes when Supabase initialization fails
    return {
      from: () => ({
        select: () => Promise.reject(new Error('Cliente Supabase não inicializado')),
      }),
      auth: {
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
    } as any;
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

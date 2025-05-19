
import { createClient } from '@supabase/supabase-js';

// These are environment variables that will be configured in Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://dkonbuwqohdacjtzampm.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrb25idXdxb2hkYWNqdHphbXBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU0NTU0NDksImV4cCI6MjA2MTAzMTQ0OX0.yVnV5XBkfcisZUGbFXDSaBZn8dfHWA-Lmlvy721wU4M';

// Check to ensure variables are defined
if (!supabaseUrl || supabaseUrl === 'https://sua-url-do-supabase.supabase.co') {
  console.warn('⚠️ VITE_SUPABASE_URL is not configured correctly! Using default URL for development.');
}

if (!supabaseAnonKey || supabaseAnonKey === 'sua-chave-anon-do-supabase') {
  console.warn('⚠️ VITE_SUPABASE_ANON_KEY is not configured correctly! Using default key for development.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'benevis-auth-storage-key',
    storage: localStorage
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
});

// Last connection test state
let lastConnectionTest = {
  timestamp: 0,
  result: false,
  inProgress: false
};

// Function to enable/disable offline mode
let offlineMode = false;
export const setOfflineMode = (offline: boolean) => {
  offlineMode = offline;
  return offlineMode;
};

export const isOfflineMode = () => offlineMode;

// Function to test Supabase connection
export const testSupabaseConnection = async (forceCheck = false) => {
  // If there's already a test in progress, don't start another
  if (lastConnectionTest.inProgress) {
    console.log('A connection test is already in progress...');
    return lastConnectionTest.result;
  }
  
  // If we're in offline mode, return false immediately
  if (offlineMode) {
    console.log('Offline mode enabled. Skipping connection test.');
    return false;
  }

  // If not forced and the last test was recent (less than 10 seconds), return the previous result
  const now = Date.now();
  if (!forceCheck && (now - lastConnectionTest.timestamp < 10000)) {
    console.log('Using recent connection test result:', lastConnectionTest.result);
    return lastConnectionTest.result;
  }

  try {
    console.log('Testing connection to Supabase...');
    lastConnectionTest.inProgress = true;
    
    // First, check authentication
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    if (authError) {
      console.error('Supabase authentication error:', authError);
      lastConnectionTest.result = false;
      lastConnectionTest.timestamp = now;
      return false;
    }
    
    console.log('Authentication status:', authData.session ? 'Authenticated' : 'Not authenticated');
    
    // Even without authentication, try to access public data
    const { data, error } = await supabase
      .from('products')
      .select('count(*)', { count: 'exact', head: true })
      .limit(1);

    lastConnectionTest.result = !error;
    lastConnectionTest.timestamp = now;
    
    if (error) {
      console.error('Error connecting to Supabase:', error);
      return false;
    }

    console.log('Successfully connected to Supabase!');
    return true;
  } catch (error) {
    console.error('Unexpected error connecting to Supabase:', error);
    lastConnectionTest.result = false;
    lastConnectionTest.timestamp = now;
    return false;
  } finally {
    lastConnectionTest.inProgress = false;
  }
};

// Export a function to force connection check
export const forceConnectionCheck = () => testSupabaseConnection(true);

// Call the test function when the module is imported
testSupabaseConnection();

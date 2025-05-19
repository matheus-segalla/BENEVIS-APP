
// This file is deprecated and should not be used anymore.
// Import from '@/integrations/supabase/client' instead

import { supabase, testSupabaseConnection } from '@/integrations/supabase/client';

// Re-export for backward compatibility
export { supabase, testSupabaseConnection };

// Export forceConnectionCheck to avoid breaking code that uses it
export const forceConnectionCheck = () => testSupabaseConnection(true);

// Export offline mode functions for backward compatibility
export const isOfflineMode = () => localStorage.getItem('app_offline_mode') === 'true';
export const setOfflineMode = (offline: boolean) => {
  localStorage.setItem('app_offline_mode', offline ? 'true' : 'false');
  return offline;
};

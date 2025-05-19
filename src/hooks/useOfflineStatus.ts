
import { useState, useEffect } from 'react';
import { testSupabaseConnection } from '@/integrations/supabase/connectionManager';

export const useOfflineStatus = () => {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // First check if browser reports we're offline
    const updateOnlineStatus = () => {
      const browserOffline = !navigator.onLine;
      if (browserOffline) {
        setIsOffline(true);
      } else {
        // If browser says we're online, verify with Supabase connection test
        testSupabaseConnection().then(isConnected => {
          setIsOffline(!isConnected);
        });
      }
    };

    // Initial check
    updateOnlineStatus();
    
    // Check when app state changes
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    
    // Setup periodic checks every 30 seconds
    const intervalId = setInterval(() => {
      if (navigator.onLine) {
        testSupabaseConnection().then(isConnected => {
          setIsOffline(!isConnected);
        });
      }
    }, 30000);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      clearInterval(intervalId);
    };
  }, []);

  return isOffline;
};

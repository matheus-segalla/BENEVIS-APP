
import { useState, useEffect, useRef } from 'react';
import { connectionManager } from '@/utils/connectionManager';
import type { ConnectionStatus } from '@/utils/connectionManager';

export function useOfflineStatus() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(connectionManager.getStatus());
  const listenerAddedRef = useRef(false);
  const isOffline = connectionStatus !== 'online';

  useEffect(() => {
    // Get initial status once
    setConnectionStatus(connectionManager.getStatus());
    
    // Only add the listener once
    if (!listenerAddedRef.current) {
      listenerAddedRef.current = true;
      
      // Only update when status really changes
      const removeListener = connectionManager.addStatusListener((status) => {
        setConnectionStatus(status);
      });
      
      return removeListener;
    }
  }, []);

  return {
    isOffline,
    isReconnecting: connectionStatus === 'reconnecting',
    connectionStatus,
    checkConnection: connectionManager.forceCheck.bind(connectionManager)
  };
}

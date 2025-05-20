
import { useState, useEffect } from 'react';
import { connectionManager } from '@/utils/connectionManager';
import type { ConnectionStatus } from '@/utils/connectionManager';

export function useOfflineStatus() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(connectionManager.getStatus());
  const isOffline = connectionStatus !== 'online';

  useEffect(() => {
    // Get initial status once
    setConnectionStatus(connectionManager.getStatus());
    
    // Only update when status really changes
    const removeListener = connectionManager.addStatusListener((status) => {
      setConnectionStatus(status);
    });

    return () => {
      removeListener();
    };
  }, []);

  return {
    isOffline,
    isReconnecting: connectionStatus === 'reconnecting',
    connectionStatus,
    checkConnection: connectionManager.forceCheck.bind(connectionManager)
  };
}

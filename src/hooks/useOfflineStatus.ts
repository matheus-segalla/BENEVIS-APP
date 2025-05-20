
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

  const getDiagnostics = () => {
    return connectionManager.getDiagnosticInfo();
  };

  const resetConnectionManager = () => {
    connectionManager.reset();
  };

  return {
    isOffline,
    isReconnecting: connectionStatus === 'reconnecting',
    connectionStatus,
    lastError: connectionManager.getLastError(),
    errors: connectionManager.getConnectionErrors(),
    checkConnection: connectionManager.forceCheck.bind(connectionManager),
    getDiagnostics,
    resetConnectionManager
  };
}

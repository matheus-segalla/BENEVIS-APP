
import React from 'react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { Wifi, WifiOff, WifiIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ConnectionStatusIndicator() {
  const { connectionStatus, checkConnection } = useOfflineStatus();
  
  const statusConfig = {
    online: {
      label: "Online",
      color: "text-green-500",
      icon: <Wifi className="h-3 w-3 mr-1" />
    },
    offline: {
      label: "Offline",
      color: "text-red-500",
      icon: <WifiOff className="h-3 w-3 mr-1" />
    },
    reconnecting: {
      label: "Reconectando",
      color: "text-yellow-500",
      icon: <WifiIcon className="h-3 w-3 mr-1 animate-pulse" />
    },
    checking: {
      label: "Verificando",
      color: "text-blue-500",
      icon: <WifiIcon className="h-3 w-3 mr-1 animate-pulse" />
    }
  };

  const currentStatus = statusConfig[connectionStatus] || statusConfig.offline;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    checkConnection();
  };

  return (
    <button 
      onClick={handleClick}
      className={cn(
        "flex items-center justify-center text-xs transition-colors hover:underline",
        currentStatus.color
      )}
    >
      {currentStatus.icon}
      <span>{currentStatus.label}</span>
    </button>
  );
}

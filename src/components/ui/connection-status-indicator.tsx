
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
      icon: <Wifi className="h-3 w-3 mr-1" />,
      background: "bg-white"
    },
    offline: {
      label: "Offline",
      color: "text-red-500",
      icon: <WifiOff className="h-3 w-3 mr-1" />,
      background: ""
    },
    reconnecting: {
      label: "Reconectando",
      color: "text-yellow-500",
      icon: <WifiIcon className="h-3 w-3 mr-1 animate-pulse" />,
      background: ""
    },
    checking: {
      label: "Verificando",
      color: "text-blue-500",
      icon: <WifiIcon className="h-3 w-3 mr-1 animate-pulse" />,
      background: ""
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
        "flex items-center justify-center text-xs transition-colors hover:underline px-2 py-1 rounded",
        currentStatus.color,
        currentStatus.background
      )}
    >
      {currentStatus.icon}
      <span>{currentStatus.label}</span>
    </button>
  );
}

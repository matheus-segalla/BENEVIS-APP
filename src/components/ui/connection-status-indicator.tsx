
import React, { useState } from 'react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { useData } from '@/context/DataContext';
import { Wifi, WifiOff, WifiIcon, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/sonner';

export function ConnectionStatusIndicator() {
  const { connectionStatus, checkConnection } = useOfflineStatus();
  const { refreshAllData } = useData();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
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

  const handleRefresh = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isRefreshing || connectionStatus !== 'online') return;
    
    setIsRefreshing(true);
    try {
      const success = await refreshAllData();
      if (success) {
        toast.success("Dados atualizados com sucesso");
      } else {
        toast.error("Erro ao atualizar dados");
      }
    } catch (error) {
      console.error("Error refreshing data:", error);
      toast.error("Erro ao atualizar dados");
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-1">
      {/* Connection Status Button */}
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

      {/* Refresh Button - only show when online */}
      {connectionStatus === 'online' && (
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className={cn(
            "flex items-center justify-center text-xs transition-colors hover:underline px-2 py-1 rounded",
            "text-blue-600 hover:text-blue-700 bg-white",
            isRefreshing && "opacity-50 cursor-not-allowed"
          )}
          title="Atualizar dados do sistema"
        >
          <RefreshCw className={cn("h-3 w-3 mr-1", isRefreshing && "animate-spin")} />
          <span>Atualizar</span>
        </button>
      )}
    </div>
  );
}


import React, { useState } from 'react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { AlertCircle, RefreshCw, Info, RotateCcw } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useData } from '@/context/DataContext';

export function OfflineBanner() {
  const { isOffline, isReconnecting, checkConnection, connectionStatus } = useOfflineStatus();
  const { refreshAllData } = useData();
  const { resetAppData } = useAuth();
  const [showDetails, setShowDetails] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  if (!isOffline) return null;

  const handleRefresh = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsRefreshing(true);
    try {
      await checkConnection(true);
      // If we're back online, try to refresh data
      if (!isOffline) {
        await refreshAllData();
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleReset = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.confirm("Isso irá limpar todos os dados em cache e reiniciar o aplicativo. Continuar?")) {
      setIsResetting(true);
      try {
        await resetAppData();
      } finally {
        setIsResetting(false);
      }
    }
  };

  const handleToggleDetails = () => {
    setShowDetails(prev => !prev);
  };

  return (
    <div className="bg-yellow-500 text-white py-2 px-4 fixed top-0 left-0 right-0 z-50 flex flex-col items-center">
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center">
          <AlertCircle className="mr-2 h-4 w-4" />
          <span>
            {isReconnecting 
              ? "Tentando reconectar ao servidor..." 
              : "Você está offline. As alterações serão sincronizadas quando você estiver online novamente."}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center text-xs bg-yellow-600 hover:bg-yellow-700 px-2 py-1 rounded disabled:opacity-50"
          >
            <RefreshCw className={`mr-1 h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Verificando...' : 'Verificar conexão'}</span>
          </button>
          
          <button
            onClick={handleToggleDetails}
            className="flex items-center text-xs bg-yellow-600 hover:bg-yellow-700 px-2 py-1 rounded"
          >
            <Info className="mr-1 h-3 w-3" />
            <span>Diagnóstico</span>
          </button>
          
          <button 
            onClick={handleReset}
            disabled={isResetting}
            className="flex items-center text-xs bg-red-600 hover:bg-red-700 px-2 py-1 rounded disabled:opacity-50"
          >
            <RotateCcw className={`mr-1 h-3 w-3 ${isResetting ? 'animate-spin' : ''}`} />
            <span>{isResetting ? 'Reiniciando...' : 'Resetar dados'}</span>
          </button>
        </div>
      </div>
      
      {showDetails && (
        <div className="mt-2 text-xs border-t border-yellow-400 pt-2 w-full">
          <p>Status atual: <strong>{connectionStatus}</strong></p>
          <p>Navegador online: <strong>{navigator.onLine ? 'Sim' : 'Não'}</strong></p>
          <p>
            Se o problema persistir, tente usar o botão "Resetar dados" para limpar o cache e reiniciar o aplicativo.
            Isso pode resolver problemas de autenticação e sincronização de dados.
          </p>
        </div>
      )}
    </div>
  );
}

export default OfflineBanner;

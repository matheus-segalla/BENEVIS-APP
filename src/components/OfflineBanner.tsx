
import React, { useState } from 'react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { AlertCircle, RefreshCw, Info } from 'lucide-react';

export function OfflineBanner() {
  const { isOffline, isReconnecting, checkConnection, connectionStatus } = useOfflineStatus();
  const [showDetails, setShowDetails] = useState(false);

  if (!isOffline) return null;

  const handleRefresh = async (e: React.MouseEvent) => {
    e.preventDefault();
    await checkConnection();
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
            className="flex items-center text-xs bg-yellow-600 hover:bg-yellow-700 px-2 py-1 rounded"
          >
            <RefreshCw className="mr-1 h-3 w-3" />
            <span>Verificar conexão</span>
          </button>
          
          <button
            onClick={handleToggleDetails}
            className="flex items-center text-xs bg-yellow-600 hover:bg-yellow-700 px-2 py-1 rounded"
          >
            <Info className="mr-1 h-3 w-3" />
            <span>Diagnóstico</span>
          </button>
        </div>
      </div>
      
      {showDetails && (
        <div className="mt-2 text-xs border-t border-yellow-400 pt-2 w-full">
          <p>Status atual: <strong>{connectionStatus}</strong></p>
          <p>Navegador online: <strong>{navigator.onLine ? 'Sim' : 'Não'}</strong></p>
          <p>
            Se o problema persistir, tente limpar o cache do navegador ou usar o modo anônimo.
          </p>
        </div>
      )}
    </div>
  );
}

export default OfflineBanner;

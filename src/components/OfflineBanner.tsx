
import React from 'react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { AlertCircle, Database, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export function OfflineBanner() {
  const { isOffline, isReconnecting, checkConnection } = useOfflineStatus();

  if (!isOffline) return null;

  const handleRefresh = async (e: React.MouseEvent) => {
    e.preventDefault();
    await checkConnection();
  };

  return (
    <div className="bg-yellow-500 text-white py-2 px-4 fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-4">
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
        
        <Link 
          to="/backup"
          className="flex items-center text-xs bg-yellow-600 hover:bg-yellow-700 px-2 py-1 rounded"
        >
          <Database className="mr-1 h-3 w-3" />
          <span>Fazer backup</span>
        </Link>
      </div>
    </div>
  );
}

export default OfflineBanner;

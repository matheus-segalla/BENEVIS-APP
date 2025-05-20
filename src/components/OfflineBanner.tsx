
import React from 'react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { AlertCircle, RefreshCw, Info } from 'lucide-react';
import { toast } from 'sonner';

export function OfflineBanner() {
  const { isOffline, isReconnecting, checkConnection, connectionStatus } = useOfflineStatus();

  if (!isOffline) return null;

  const handleRefresh = async (e: React.MouseEvent) => {
    e.preventDefault();
    toast.info("Verificando conexão...");
    const isOnline = await checkConnection();
    if (!isOnline) {
      toast.error("Ainda não foi possível estabelecer conexão com o servidor.");
    }
  };

  const handleDiagnostic = (e: React.MouseEvent) => {
    e.preventDefault();
    const diagnosticInfo = {
      browserInfo: navigator.userAgent,
      connectionStatus,
      onLine: navigator.onLine,
      timestamp: new Date().toISOString()
    };
    console.log("Diagnóstico de conexão:", diagnosticInfo);
    toast.info("Informações de diagnóstico exibidas no console (F12)");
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
        <button 
          onClick={handleDiagnostic}
          className="flex items-center text-xs bg-yellow-600 hover:bg-yellow-700 px-2 py-1 rounded"
        >
          <Info className="mr-1 h-3 w-3" />
          <span>Diagnóstico</span>
        </button>
      </div>
    </div>
  );
}

export default OfflineBanner;

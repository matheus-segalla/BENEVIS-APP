
// This component shows a banner when the user is offline
// and also handles various connection-related statuses

import React, { useEffect, useState } from "react";
import { useOfflineStatus } from "@/hooks/useOfflineStatus";
import { useAuth } from "@/hooks/useAuth";
import { WifiOffIcon, RefreshCcwIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import type { ConnectionStatus } from "@/utils/connectionManager";

export const OfflineBanner: React.FC = () => {
  const { connectionStatus, isOffline, checkConnection } = useOfflineStatus();
  const { user, resetAppData } = useAuth();
  const [isVisible, setIsVisible] = useState(false);

  // Show the banner with a slight delay to avoid flashing on page load
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isOffline) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [isOffline]);

  // Handle reconnection attempt
  const handleReconnect = async () => {
    if (checkConnection) {
      checkConnection();
    }
    toast.info("Tentando reconectar...");
  };

  // Handle data reset
  const handleDataReset = async () => {
    if (!resetAppData) {
      toast.error("Função de reset não disponível");
      return;
    }

    try {
      await resetAppData();
      toast.success("Dados locais limpos com sucesso");
      // Force a page reload to ensure clean state
      window.location.reload();
    } catch (error) {
      toast.error("Erro ao limpar dados");
      console.error("Error resetting app data:", error);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 fixed top-0 left-0 right-0 z-50 shadow-sm">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center space-x-2 text-yellow-800">
          <WifiOffIcon className="h-4 w-4" />
          <span className="text-sm font-medium">
            {connectionStatus === "checking" || connectionStatus === "reconnecting"
              ? "Verificando conexão..."
              : "Você está offline. Algumas funcionalidades podem não estar disponíveis."}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="text-xs h-7 px-2 bg-white"
            onClick={handleReconnect}
          >
            <RefreshCcwIcon className="h-3 w-3 mr-1" />
            Reconectar
          </Button>
          {user && (
            <Button
              size="sm"
              variant="outline"
              className="text-xs h-7 px-2 bg-white"
              onClick={handleDataReset}
            >
              Limpar dados locais
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

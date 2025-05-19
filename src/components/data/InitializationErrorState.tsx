
import React from "react";
import { useNavigate } from "react-router-dom";
import { forceConnectionCheck } from "@/integrations/supabase/connectionManager";
import { cleanupAuthState } from "@/utils/authUtils";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, LogOut } from "lucide-react";

interface InitializationErrorStateProps {
  error: Error | null;
}

export const InitializationErrorState: React.FC<InitializationErrorStateProps> = ({ error }) => {
  const navigate = useNavigate();

  const handleRetry = async () => {
    // Force connection check before reload
    await forceConnectionCheck();
    // Wait a moment before reload to ensure connection check completes
    setTimeout(() => window.location.reload(), 1000);
  };

  const handleRedirectToLogin = () => {
    // Clean up auth state before redirecting to login
    cleanupAuthState();
    navigate("/auth");
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200 max-w-md">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao inicializar hooks de dados</h2>
        <p className="text-gray-700 mb-4">{error instanceof Error ? error.message : "Ocorreu um erro desconhecido"}</p>
        <div className="flex gap-2 justify-center mt-4">
          <Button 
            onClick={handleRetry}
            className="bg-red-600 hover:bg-red-700 text-white flex items-center justify-center"
          >
            <RefreshCw className="mr-2 h-4 w-4" /> 
            Tentar novamente
          </Button>
          <Button 
            onClick={handleRedirectToLogin}
            className="bg-gray-600 hover:bg-gray-700 text-white flex items-center justify-center"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Ir para login
          </Button>
        </div>
      </div>
    </div>
  );
};

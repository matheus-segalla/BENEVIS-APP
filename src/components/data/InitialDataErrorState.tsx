
import React from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useNavigate } from "react-router-dom";
import { AlertCircle, RefreshCw, LogOut, Coffee, HomeIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InitialDataErrorStateProps {
  errorMessage: string;
  isRetrying: boolean;
  onRetry: () => void;
  retryCount?: number;
}

export const InitialDataErrorState: React.FC<InitialDataErrorStateProps> = ({
  errorMessage,
  isRetrying,
  onRetry,
  retryCount = 0
}) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear localStorage to fix potential auth issues
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        localStorage.removeItem(key);
      }
    });
    navigate("/auth");
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200 max-w-md">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao carregar dados essenciais</h2>
        <p className="text-gray-700 mb-4">{errorMessage || "Ocorreu um erro desconhecido"}</p>
        
        {retryCount > 0 && (
          <p className="text-sm text-gray-600 mb-2">
            Tentativa {retryCount} de reconexão falhou
          </p>
        )}
        
        <div className="flex flex-col gap-2 mt-4">
          <Button 
            onClick={onRetry}
            disabled={isRetrying}
            className="bg-red-600 hover:bg-red-700 text-white disabled:bg-red-300 flex items-center justify-center"
          >
            {isRetrying ? (
              <>
                <LoadingSpinner size={16} className="mr-2" />
                Reconectando...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" /> 
                Tentar novamente
              </>
            )}
          </Button>
          
          <Button 
            onClick={handleLogout}
            className="bg-gray-600 hover:bg-gray-700 text-white flex items-center justify-center"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Ir para login
          </Button>
          
          <Button 
            onClick={() => navigate("/")}
            variant="outline"
            className="border-gray-300 flex items-center justify-center"
          >
            <HomeIcon className="mr-2 h-4 w-4" />
            Voltar para a página inicial
          </Button>
          
          {retryCount >= 3 && (
            <div className="mt-4 p-2 bg-amber-50 border border-amber-200 rounded">
              <p className="text-sm text-amber-700 flex items-center">
                <Coffee className="h-4 w-4 mr-1" /> 
                Se o problema persistir, tente verificar sua conexão com a internet ou limpar os dados do navegador.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

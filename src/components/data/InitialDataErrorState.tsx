
import React from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useNavigate } from "react-router-dom";

interface InitialDataErrorStateProps {
  errorMessage: string;
  isRetrying: boolean;
  onRetry: () => void;
}

export const InitialDataErrorState: React.FC<InitialDataErrorStateProps> = ({
  errorMessage,
  isRetrying,
  onRetry
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
        <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao carregar dados essenciais</h2>
        <p className="text-gray-700 mb-4">{errorMessage || "Ocorreu um erro desconhecido"}</p>
        <div className="flex gap-2 justify-center mt-4">
          <button 
            onClick={onRetry}
            disabled={isRetrying}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-red-300"
          >
            {isRetrying ? (
              <>
                <LoadingSpinner size={16} className="inline mr-2" />
                Reconectando...
              </>
            ) : (
              'Tentar novamente'
            )}
          </button>
          <button 
            onClick={() => navigate("/auth")}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Ir para login
          </button>
        </div>
      </div>
    </div>
  );
};

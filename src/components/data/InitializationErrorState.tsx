
import React from "react";
import { useNavigate } from "react-router-dom";
import { forceConnectionCheck } from "@/integrations/supabase/connectionManager";

interface InitializationErrorStateProps {
  error: Error | null;
}

export const InitializationErrorState: React.FC<InitializationErrorStateProps> = ({ error }) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
        <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao inicializar hooks de dados</h2>
        <p className="text-gray-700 mb-4">{error instanceof Error ? error.message : "Ocorreu um erro desconhecido"}</p>
        <div className="flex gap-2 justify-center mt-4">
          <button 
            onClick={() => {
              // Force connection check before reload
              forceConnectionCheck();
              setTimeout(() => window.location.reload(), 1000);
            }}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Tentar novamente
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

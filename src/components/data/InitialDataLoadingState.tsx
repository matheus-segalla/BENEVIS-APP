
import React from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Database, Users, ShoppingCart, Server } from "lucide-react";

interface InitialDataLoadingStateProps {
  step?: 'auth' | 'products' | 'customers' | 'all';
  message?: string;
}

export const InitialDataLoadingState: React.FC<InitialDataLoadingStateProps> = ({ 
  step = 'all',
  message
}) => {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center bg-white p-8 rounded-lg shadow-sm max-w-md">
        <LoadingSpinner size={48} className="mb-4" />
        
        <p className="text-lg font-medium text-gray-700 mb-2">
          {message || "Inicializando o sistema"}
        </p>
        
        <div className="space-y-2 mt-4">
          <div className="flex items-center">
            <Server className={`h-4 w-4 ${step === 'auth' ? 'text-blue-600 animate-pulse' : 'text-green-600'}`} />
            <span className="ml-2 text-sm text-gray-600">
              {step === 'auth' ? 'Verificando autenticação...' : 'Autenticação verificada'}
            </span>
          </div>

          <div className="flex items-center">
            <Database className={`h-4 w-4 ${step === 'products' ? 'text-blue-600 animate-pulse' : (step === 'all' || step === 'auth' ? 'text-gray-400' : 'text-green-600')}`} />
            <span className="ml-2 text-sm text-gray-600">
              {step === 'products' ? 'Carregando produtos...' : (step === 'all' || step === 'auth' ? 'Preparando produtos...' : 'Produtos carregados')}
            </span>
          </div>
          
          <div className="flex items-center">
            <Users className={`h-4 w-4 ${step === 'customers' ? 'text-blue-600 animate-pulse' : (step === 'all' || step === 'auth' || step === 'products' ? 'text-gray-400' : 'text-green-600')}`} />
            <span className="ml-2 text-sm text-gray-600">
              {step === 'customers' ? 'Carregando clientes...' : (step === 'all' || step === 'auth' || step === 'products' ? 'Preparando clientes...' : 'Clientes carregados')}
            </span>
          </div>
          
          <div className="flex items-center">
            <ShoppingCart className={`h-4 w-4 text-gray-400`} />
            <span className="ml-2 text-sm text-gray-600">
              Preparando dados de vendas...
            </span>
          </div>
        </div>
        
        <div className="mt-4 text-xs text-gray-500">
          Estamos preparando tudo para você...
        </div>
      </div>
    </div>
  );
};

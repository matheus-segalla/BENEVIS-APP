
import React from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export const InitialDataLoadingState: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <LoadingSpinner size={48} className="mb-4" />
        <p className="text-lg font-medium text-gray-700">Carregando produtos e clientes...</p>
      </div>
    </div>
  );
};

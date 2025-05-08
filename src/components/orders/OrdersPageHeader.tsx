
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

type OrdersPageHeaderProps = {
  onCreateNew: () => void;
  isProcessingAction: boolean;
};

const OrdersPageHeader = ({ onCreateNew, isProcessingAction }: OrdersPageHeaderProps) => {
  const { user, setupMFA } = useAuth();
  
  // Function to handle MFA setup
  const handleSetupMFA = () => {
    setupMFA();
  };

  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pedidos</h1>
        <p className="text-muted-foreground mt-1">Gerencie todos os seus pedidos</p>
      </div>
      <div className="flex gap-2">
        {user && !user.factors && (
          <Button 
            onClick={handleSetupMFA}
            variant="outline"
            className="flex items-center"
          >
            <Shield className="mr-1 h-4 w-4" />
            Ativar 2FA
          </Button>
        )}
        <Button 
          onClick={onCreateNew} 
          disabled={isProcessingAction}
        >
          <Plus className="mr-1 h-4 w-4" />
          Novo Pedido
        </Button>
      </div>
    </div>
  );
};

export default OrdersPageHeader;

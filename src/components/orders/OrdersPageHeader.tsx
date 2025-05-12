
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, Shield, Receipt } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

type OrdersPageHeaderProps = {
  onCreateNew: () => void;
  onCreateNewReceipt: () => void;
  isProcessingAction: boolean;
};

const OrdersPageHeader = ({
  onCreateNew,
  onCreateNewReceipt,
  isProcessingAction
}: OrdersPageHeaderProps) => {
  const {
    user,
    setupMFA
  } = useAuth();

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
            variant="outline"
            onClick={handleSetupMFA}
            className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
          >
            <Shield className="mr-1 h-4 w-4" />
            Ativar 2FA
          </Button>
        )}
        <Button 
          variant="outline" 
          onClick={onCreateNewReceipt} 
          disabled={isProcessingAction}
          className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
        >
          <Receipt className="mr-1 h-4 w-4" />
          Novo Recibo
        </Button>
        <Button onClick={onCreateNew} disabled={isProcessingAction}>
          <Plus className="mr-1 h-4 w-4" />
          Novo Pedido
        </Button>
      </div>
    </div>
  );
};

export default OrdersPageHeader;


import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import SecurityAlert from "@/components/auth/SecurityAlert";

type OrdersPageHeaderProps = {
  onCreateNew: () => void;
  isProcessingAction: boolean;
};

const OrdersPageHeader = ({
  onCreateNew,
  isProcessingAction
}: OrdersPageHeaderProps) => {
  const { user } = useAuth();
  
  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight">Pedidos</h1>
        <div className="flex gap-2">
          <Button onClick={onCreateNew} disabled={isProcessingAction}>
            <Plus className="mr-1 h-4 w-4" />
            Novo Pedido
          </Button>
        </div>
      </div>
      
      {/* Show security alert if user is logged in */}
      <SecurityAlert show={!!user} />
    </div>
  );
};

export default OrdersPageHeader;

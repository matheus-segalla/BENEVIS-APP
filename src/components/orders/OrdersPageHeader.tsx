
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type OrdersPageHeaderProps = {
  onCreateNew: () => void;
  isProcessingAction: boolean;
};

const OrdersPageHeader = ({ onCreateNew, isProcessingAction }: OrdersPageHeaderProps) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pedidos</h1>
        <p className="text-muted-foreground mt-1">Gerencie todos os seus pedidos</p>
      </div>
      <Button 
        onClick={onCreateNew} 
        disabled={isProcessingAction}
      >
        <Plus className="mr-1 h-4 w-4" />
        Novo Pedido
      </Button>
    </div>
  );
};

export default OrdersPageHeader;

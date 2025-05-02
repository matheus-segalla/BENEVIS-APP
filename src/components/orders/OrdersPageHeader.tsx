
import React from "react";
import { Button } from "@/components/ui/button";

type OrdersPageHeaderProps = {
  onCreateNew: () => void;
  isProcessingAction: boolean;
};

const OrdersPageHeader = ({ onCreateNew, isProcessingAction }: OrdersPageHeaderProps) => {
  return (
    <div className="flex justify-between items-center">
      <h1 className="text-3xl font-bold">Pedidos</h1>
      <Button 
        onClick={onCreateNew} 
        disabled={isProcessingAction}
      >
        Novo Pedido
      </Button>
    </div>
  );
};

export default OrdersPageHeader;

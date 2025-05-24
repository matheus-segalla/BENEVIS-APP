
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

type OrdersPageHeaderProps = {
  onCreateNew: () => void;
  isProcessingAction: boolean;
};

const OrdersPageHeader = ({
  onCreateNew,
  isProcessingAction
}: OrdersPageHeaderProps) => {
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
    </div>
  );
};

export default OrdersPageHeader;


import React from "react";
import { Button } from "@/components/ui/button";
import PageHeader from "../shared/PageHeader";
import { ShoppingCart, Receipt } from "lucide-react";

type OrdersPageHeaderProps = {
  onCreateNew: (isReceipt?: boolean) => void;
  isProcessingAction: boolean;
};

const OrdersPageHeader: React.FC<OrdersPageHeaderProps> = ({
  onCreateNew,
  isProcessingAction,
}) => {
  return (
    <PageHeader
      title="Pedidos e Recibos"
      description="Gerenciar pedidos e recibos de clientes"
    >
      <div className="flex gap-2">
        <Button 
          onClick={() => onCreateNew(false)} 
          disabled={isProcessingAction} 
          className="flex items-center gap-1"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Novo Pedido</span>
        </Button>
        <Button 
          onClick={() => onCreateNew(true)} 
          disabled={isProcessingAction}
          variant="outline"
          className="flex items-center gap-1"
        >
          <Receipt className="h-4 w-4" />
          <span>Novo Recibo</span>
        </Button>
      </div>
    </PageHeader>
  );
};

export default OrdersPageHeader;

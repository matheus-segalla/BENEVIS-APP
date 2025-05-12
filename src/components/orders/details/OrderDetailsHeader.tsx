
import React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { X, Printer, FileText } from "lucide-react";

type OrderDetailsHeaderProps = {
  orderId: string;
  orderDate: Date;
  onPrint: () => void;
  onClose: () => void;
  formattedDate?: string; // Add this to maintain compatibility with existing code
};

const OrderDetailsHeader: React.FC<OrderDetailsHeaderProps> = ({ 
  orderId, 
  orderDate, 
  onPrint, 
  onClose,
  formattedDate 
}) => {
  const formattedOrderDate = formattedDate || format(orderDate, 'dd/MM/yyyy');
  
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h3 className="text-lg font-semibold">Pedido #{orderId.substring(0, 8)}</h3>
        <p className="text-sm text-gray-500">Data: {formattedOrderDate}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onPrint} className="flex items-center gap-1">
          <Printer className="h-4 w-4" />
          Imprimir
        </Button>
        <Button variant="outline" size="sm" onClick={onClose} className="flex items-center gap-1">
          <X className="h-4 w-4" />
          Fechar
        </Button>
      </div>
    </div>
  );
};

export default OrderDetailsHeader;

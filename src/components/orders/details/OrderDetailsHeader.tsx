
import React from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { X, Printer, FileText, Receipt, ShoppingCart } from "lucide-react";

type OrderDetailsHeaderProps = {
  orderId: string;
  orderDate: Date;
  onPrint: () => void;
  onClose: () => void;
  formattedDate?: string; // Add this to maintain compatibility with existing code
  isReceipt?: boolean;
};

const OrderDetailsHeader: React.FC<OrderDetailsHeaderProps> = ({ 
  orderId, 
  orderDate, 
  onPrint, 
  onClose,
  formattedDate,
  isReceipt = false
}) => {
  const formattedOrderDate = formattedDate || format(orderDate, 'dd/MM/yyyy');
  
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        {isReceipt ? (
          <Receipt className="h-5 w-5 text-amber-600" />
        ) : (
          <ShoppingCart className="h-5 w-5 text-blue-600" />
        )}
        <div>
          <h3 className="text-lg font-semibold">
            {isReceipt ? "Recibo" : "Pedido"} #{orderId.substring(0, 8)}
          </h3>
          <p className="text-sm text-gray-500">Data: {formattedOrderDate}</p>
        </div>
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

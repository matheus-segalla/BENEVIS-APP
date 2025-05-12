
import React from "react";
import { DialogTitle } from "@/components/ui/dialog";
import { Receipt, ShoppingCart } from "lucide-react";
import type { Order } from "@/types/orders";

type OrderDialogHeaderProps = {
  order?: Order;
  title?: string;
  isReceipt?: boolean;
  // Added new props to match the usage in EditOrderDialog
  isManualClient?: boolean;
  setIsManualClient?: (isManual: boolean) => void;
  onClose?: () => void;
  showClientSwitch?: boolean;
};

const OrderDialogHeader: React.FC<OrderDialogHeaderProps> = ({ 
  order, 
  title, 
  isReceipt = false,
  isManualClient,
  setIsManualClient,
  onClose,
  showClientSwitch 
}) => {
  // If isReceipt is not explicitly provided, check the order object
  const isReceiptMode = isReceipt || order?.isReceipt || false;
  
  return (
    <div className="flex items-center gap-3">
      {isReceiptMode ? (
        <Receipt className="h-5 w-5 text-amber-600" />
      ) : (
        <ShoppingCart className="h-5 w-5 text-blue-600" />
      )}
      <DialogTitle className={isReceiptMode ? "text-amber-700" : "text-blue-700"}>
        {title || (
          order 
            ? `Editar ${isReceiptMode ? "Recibo" : "Pedido"} #${order.id.substring(0, 8)}` 
            : `Novo ${isReceiptMode ? "Recibo" : "Pedido"}`
        )}
      </DialogTitle>
      {isReceiptMode && (
        <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full border border-amber-200">
          Recibo
        </span>
      )}
    </div>
  );
};

export default OrderDialogHeader;

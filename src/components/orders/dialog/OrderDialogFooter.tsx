
import React from "react";
import OrderFooter from "../OrderFooter";
import type { Order } from "@/types/orders";

type OrderDialogFooterProps = {
  total: number;
  order?: Order;
  isProcessingAction: boolean;
  isReceipt?: boolean;
};

const OrderDialogFooter: React.FC<OrderDialogFooterProps> = ({
  total,
  order,
  isProcessingAction,
  isReceipt = false
}) => {
  return (
    <div className={`border-t p-6 ${
      isReceipt 
        ? "bg-gradient-to-r from-amber-50 to-yellow-50" 
        : "bg-gradient-to-r from-gray-50 to-blue-50"
    } flex-shrink-0 shadow-inner`}>
      <OrderFooter 
        total={total} 
        order={order} 
        isSubmitting={isProcessingAction} 
        isReceipt={isReceipt}
      />
    </div>
  );
};

export default OrderDialogFooter;

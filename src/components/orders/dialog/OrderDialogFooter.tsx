
import React from "react";
import OrderFooter from "../OrderFooter";
import type { Order } from "@/types/orders";

type OrderDialogFooterProps = {
  total?: number;
  order?: Order;
  isProcessingAction?: boolean;
  // Added new props to match usage in OrdersDialogs.tsx
  onCancel?: () => void;
  formDirty?: boolean;
  isSubmitting?: boolean;
};

const OrderDialogFooter: React.FC<OrderDialogFooterProps> = ({
  total = 0,
  order,
  isProcessingAction = false,
  onCancel,
  formDirty,
  isSubmitting,
}) => {
  return (
    <div className="border-t p-6 bg-gradient-to-r from-gray-50 to-blue-50 flex-shrink-0 shadow-inner">
      <OrderFooter 
        total={total} 
        order={order} 
        isSubmitting={isSubmitting || isProcessingAction} 
      />
    </div>
  );
};

export default OrderDialogFooter;

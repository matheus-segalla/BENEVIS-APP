
import React from "react";
import OrderFooter from "../OrderFooter";
import type { Order } from "@/types/orders";

type OrderDialogFooterProps = {
  total: number;
  order?: Order;
  isProcessingAction: boolean;
  discount?: number;
  onDiscountChange?: (value: number) => void;
};

const OrderDialogFooter: React.FC<OrderDialogFooterProps> = ({
  total,
  order,
  isProcessingAction,
  discount = 0,
  onDiscountChange = () => {}
}) => {
  return (
    <div className="border-t p-6 bg-gradient-to-r from-gray-50 to-blue-50 flex-shrink-0 shadow-inner">
      <OrderFooter 
        total={total} 
        order={order} 
        isSubmitting={isProcessingAction} 
        discount={discount}
        onDiscountChange={onDiscountChange}
      />
    </div>
  );
};

export default OrderDialogFooter;

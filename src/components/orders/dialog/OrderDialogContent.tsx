
import React from "react";
import OrderForm from "../OrderForm";
import type { Order } from "@/types/orders";

type OrderDialogContentProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  discount?: number;
};

const OrderDialogContent: React.FC<OrderDialogContentProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  discount = 0,
}) => {
  return (
    <div className="flex-1 overflow-auto px-6 pb-6">
      <OrderForm
        order={order}
        onSubmitSuccess={onSubmitSuccess}
        setFormDirty={setFormDirty}
        isProcessingAction={isProcessingAction}
        isManualClient={isManualClient}
        hideSubmitButtons={true}
        discount={discount}
      />
    </div>
  );
};

export default OrderDialogContent;


import React, { useState } from "react";
import OrderForm from "../OrderForm";
import type { Order } from "@/types/orders";

type OrderDialogContentProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  initialIsReceipt?: boolean;
};

const OrderDialogContent: React.FC<OrderDialogContentProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  initialIsReceipt = false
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
        initialIsReceipt={initialIsReceipt || order?.isReceipt}
      />
    </div>
  );
};

export default OrderDialogContent;

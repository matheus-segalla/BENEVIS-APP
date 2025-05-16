
import React, { useState, useEffect } from "react";
import OrderForm from "../OrderForm";
import type { Order } from "@/types/orders";

type OrderDialogContentProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  discount?: number;
  setTotal: (total: number) => void;
  hideItemsSection?: boolean;  // Nova prop para ocultar a seção de itens
};

const OrderDialogContent: React.FC<OrderDialogContentProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  discount = 0,
  setTotal,
  hideItemsSection = false,  // Valor padrão é false (mostra os itens)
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
        onTotalChange={setTotal}
        editMode={!!order}
        hideItemsSection={hideItemsSection}  // Passa a prop para o OrderForm
      />
    </div>
  );
};

export default OrderDialogContent;

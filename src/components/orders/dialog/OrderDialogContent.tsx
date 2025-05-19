
import React from "react";
import OrderForm from "../OrderForm";
import type { Order, OrderItem } from "@/types/orders";

type OrderDialogContentProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  discount?: number;
  setTotal: (total: number) => void;
  // Props for item management
  items: OrderItem[];
  addItem: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem: (index: number) => boolean;
  updateItem: (index: number, updates: Partial<OrderItem>) => boolean;
  hideItemsSection?: boolean;
};

const OrderDialogContent: React.FC<OrderDialogContentProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  discount = 0,
  setTotal,
  // Item management props
  items,
  addItem,
  removeItem,
  updateItem,
  hideItemsSection = false
}) => {
  console.log("OrderDialogContent: Renderizando com", items.length, "itens");
  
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
        // Pass the item management props
        items={items}
        addItem={addItem}
        removeItem={removeItem}
        updateItem={updateItem}
        hideItemsSection={hideItemsSection}
      />
    </div>
  );
};

export default OrderDialogContent;

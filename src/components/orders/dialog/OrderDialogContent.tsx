
import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UseFormReturn } from "react-hook-form";
import type { Order, OrderItem } from "@/types/orders";
import OrderForm from "../OrderForm";

type OrderDialogContentProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  discount: number;
  setTotal: (total: number) => void;
  items: OrderItem[];
  addItem: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem: (index: number) => boolean;
  updateItem: (index: number, updates: Partial<OrderItem>) => boolean;
  form?: UseFormReturn<any>;
  onCustomerCreated?: (customerId: string) => void;
};

const OrderDialogContent: React.FC<OrderDialogContentProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  discount,
  setTotal,
  items,
  addItem,
  removeItem,
  updateItem,
  form,
  onCustomerCreated
}) => {
  return (
    <ScrollArea className="flex-1 px-3 sm:px-6">
      <div className="space-y-3 sm:space-y-6 pb-4 sm:pb-6">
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
          items={items}
          addItem={addItem}
          removeItem={removeItem}
          updateItem={updateItem}
          externalForm={form}
          onCustomerCreated={onCustomerCreated}
        />
      </div>
    </ScrollArea>
  );
};

export default OrderDialogContent;


import React from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DialogDescription } from "@/components/ui/dialog";
import OrderForm from "@/components/orders/OrderForm";
import type { OrderItem, Order } from "@/types/orders";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "@/components/orders/form/useOrderFormLogic";

type OrderDialogContentProps = {
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  discount?: number;
  setTotal?: (total: number) => void;
  items: OrderItem[];
  addItem: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem: (index: number) => boolean;
  updateItem: (index: number, updates: Partial<OrderItem>) => boolean;
  order?: Order;
  hideSubmitButtons?: boolean;
  form?: UseFormReturn<OrderFormInputs>;
};

const OrderDialogContent: React.FC<OrderDialogContentProps> = ({
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  discount = 0,
  setTotal,
  items,
  addItem,
  removeItem,
  updateItem,
  order,
  hideSubmitButtons = false,
  form
}) => {
  // If form is provided, use it, otherwise pass undefined to OrderForm
  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-gradient-to-b from-white to-purple-50">
      <DialogDescription className="sr-only">
        Formulário para criar ou editar um pedido
      </DialogDescription>
      
      <ScrollArea className="flex-1 overflow-y-auto pr-4 -mr-4">
        <div className="space-y-6 pr-2 pb-4 px-6 pt-2">
          <OrderForm
            order={order}
            onSubmitSuccess={onSubmitSuccess}
            setFormDirty={setFormDirty}
            isProcessingAction={isProcessingAction}
            isManualClient={isManualClient}
            hideSubmitButtons={true} // Always set to true
            discount={discount}
            onTotalChange={setTotal}
            items={items}
            addItem={addItem}
            removeItem={removeItem}
            updateItem={updateItem}
            externalForm={form} // Pass the form as externalForm
          />
        </div>
      </ScrollArea>
    </div>
  );
};

export default OrderDialogContent;

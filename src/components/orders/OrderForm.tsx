
import React from "react";
import { Form } from "@/components/ui/form";
import type { Order } from "@/types/orders";
import { useOrderForm } from "@/hooks/orders/useOrderForm";
import OrderFormContent from "./OrderFormContent";

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  isManualClient?: boolean;
  hideSubmitButtons?: boolean;
  initialIsReceipt?: boolean;
};

const OrderForm: React.FC<OrderFormProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient = false,
  hideSubmitButtons = false,
  initialIsReceipt = false
}) => {
  // Use our custom hook to handle all the form logic
  const {
    form,
    customers,
    products,
    items,
    total,
    isSubmitting,
    customerConflict,
    handleFormChange,
    onSubmit,
    addItem,
    removeItem,
    updateItem,
    resolveCustomerConflict,
    clearCustomerConflict
  } = useOrderForm({
    order,
    onSubmitSuccess,
    setFormDirty,
    isManualClient,
    isReceipt: initialIsReceipt
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" id="order-form">
        <OrderFormContent
          form={form}
          customers={customers}
          products={products}
          items={items}
          total={total}
          onAddItem={addItem}
          onRemoveItem={removeItem}
          onUpdateItem={updateItem}
          handleFormChange={handleFormChange}
          isManualClient={initialIsReceipt ? true : isManualClient}
          order={order}
          isSubmitting={isSubmitting}
          hideSubmitButtons={hideSubmitButtons}
          customerConflict={customerConflict}
          resolveCustomerConflict={resolveCustomerConflict}
          clearCustomerConflict={clearCustomerConflict}
          isReceipt={initialIsReceipt}
        />
      </form>
    </Form>
  );
};

export default OrderForm;

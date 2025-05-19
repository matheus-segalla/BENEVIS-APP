
import React from "react";
import { Form } from "@/components/ui/form";
import { OrderFormInputs, useOrderFormLogic } from "./form/useOrderFormLogic";
import { useData } from "@/context/DataContext";
import CustomerFormSection from "./form/CustomerFormSection";
import OrderFormFields from "./form/OrderFormFields";
import OrderFormActions from "./form/OrderFormActions";
import ItemsFormSection from "./form/ItemsFormSection";
import { Separator } from "@/components/ui/separator";
import type { Order, OrderItem } from "@/types/orders";

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  hideSubmitButtons?: boolean;
  discount?: number;
  onTotalChange?: (total: number) => void;
  editMode?: boolean;
  // Props for item management
  items: OrderItem[];
  addItem: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem: (index: number) => boolean;
  updateItem: (index: number, updates: Partial<OrderItem>) => boolean;
  hideItemsSection?: boolean;
};

const OrderForm: React.FC<OrderFormProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  hideSubmitButtons = false,
  discount = 0,
  onTotalChange,
  editMode = false,
  // Item management props
  items,
  addItem,
  removeItem,
  updateItem,
  hideItemsSection = false
}) => {
  const { products, addOrder, updateOrder, fetchCustomers } = useData();
  
  const {
    form,
    isSubmitting,
    total,
    localDiscount,
    handleFormChange,
    handleDiscountChange,
    onSubmit
  } = useOrderFormLogic(
    items,
    discount,
    isManualClient,
    order,
    onSubmitSuccess,
    setFormDirty,
    onTotalChange,
    addOrder,
    updateOrder,
    fetchCustomers
  );

  return (
    <Form {...form}>
      <form id="order-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <CustomerFormSection
          form={form}
          onFormChange={handleFormChange}
          isManualClient={isManualClient}
        />

        {!hideItemsSection && (
          <ItemsFormSection
            items={items}
            products={products}
            addItem={addItem}
            removeItem={removeItem}
            updateItem={updateItem}
            onFormChange={handleFormChange}
            total={total}
          />
        )}

        <OrderFormFields
          form={form}
          discount={localDiscount}
          onDiscountChange={handleDiscountChange}
          onFormChange={handleFormChange}
        />

        <OrderFormActions
          editMode={editMode}
          isSubmitting={isSubmitting}
          isProcessingAction={isProcessingAction}
          orderExists={!!order}
          onReset={() => setFormDirty(true)}
          hidden={hideSubmitButtons}
        />
      </form>
    </Form>
  );
};

export default OrderForm;

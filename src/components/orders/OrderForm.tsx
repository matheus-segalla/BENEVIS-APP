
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
import SellerSelect, { SellerType } from "@/components/shared/SellerSelect";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";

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
  const { products, addOrder, updateOrder: updateOrderContext, fetchCustomers } = useData();
  
  // Create wrapper function to match useOrderFormLogic expected signature
  const updateOrderWrapper = async (orderId: string, orderData: Partial<Order>, orderItems: OrderItem[]) => {
    try {
      const result = await updateOrderContext(orderId, orderData, orderItems);
      return result;
    } catch (error) {
      console.error("Error updating order:", error);
      return false;
    }
  };
  
  // Wrap fetchCustomers to adjust the return type to match expected void
  const fetchCustomersWrapper = async () => {
    try {
      await fetchCustomers();
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };
  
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
    updateOrderWrapper,
    fetchCustomersWrapper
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
          onFormChange={handleFormChange}
        />
        
        <FormField
          control={form.control}
          name="seller"
          render={({ field }) => (
            <FormItem className="mb-4">
              <FormLabel>Vendedor (Opcional)</FormLabel>
              <FormControl>
                <SellerSelect
                  value={field.value as SellerType}
                  onChange={(value) => {
                    field.onChange(value);
                    handleFormChange();
                  }}
                />
              </FormControl>
            </FormItem>
          )}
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

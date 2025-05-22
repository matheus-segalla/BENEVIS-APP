
import React from "react";
import { Form } from "@/components/ui/form";
import { OrderFormInputs, useOrderFormLogic } from "./form/useOrderFormLogic";
import { useData } from "@/context/DataContext";
import CustomerFormSection from "./form/CustomerFormSection";
import OrderFormFields from "./form/OrderFormFields";
import OrderFormActions from "./form/OrderFormActions";
import ItemsFormSection from "./form/ItemsFormSection";
import type { Order, OrderItem } from "@/types/orders";
import SellerSelect, { SellerType } from "@/components/shared/SellerSelect";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { UseFormReturn, SubmitHandler } from "react-hook-form";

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
  externalForm?: UseFormReturn<OrderFormInputs>; // Add external form prop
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
  hideItemsSection = false,
  externalForm // Use external form if provided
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
  
  // Only use the hook if an external form is not provided
  const {
    form: internalForm,
    isSubmitting,
    total,
    localDiscount,
    handleFormChange,
    handleDiscountChange,
    onSubmit
  } = !externalForm ? useOrderFormLogic(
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
  ) : { 
    form: null, 
    isSubmitting: false, 
    total: 0, 
    localDiscount: 0, 
    handleFormChange: () => {}, 
    handleDiscountChange: () => {}, 
    onSubmit: () => {} 
  };

  // Use external form if provided, otherwise use internal form
  const form = externalForm || internalForm;
  
  // If no form is available, don't render
  if (!form) return null;

  // Create a typed submit handler for the form
  const submitHandler: SubmitHandler<OrderFormInputs> = externalForm 
    ? () => {} // No-op for external form
    : onSubmit; // Use onSubmit for internal form

  return (
    <Form {...form}>
      <form id="order-form" onSubmit={form.handleSubmit(submitHandler)} className="space-y-4">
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
              <FormLabel>Vendedor</FormLabel>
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

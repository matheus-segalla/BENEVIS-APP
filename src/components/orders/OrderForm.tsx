
import React, { useEffect } from "react";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Order, OrderItem } from "@/types/orders";
import OrderFooter from "./OrderFooter";
import { useOrderFormLogic } from "./form/useOrderFormLogic";
import CustomerFormSection from "./form/CustomerFormSection";
import ItemsFormSection from "./form/ItemsFormSection";
import { useOrderItems } from "@/hooks/orders/useOrderItems";

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  isManualClient?: boolean;
  hideSubmitButtons?: boolean;
  discount?: number;
  onTotalChange?: (total: number) => void;
  editMode?: boolean;
  // Props for external item management
  items?: OrderItem[];
  addItem?: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem?: (index: number) => boolean;
  updateItem?: (index: number, updates: Partial<OrderItem>) => void;
  hideItemsSection?: boolean;
};

const OrderForm: React.FC<OrderFormProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient = false,
  hideSubmitButtons = false,
  discount = 0,
  onTotalChange,
  // Add new props for external item management with defaults
  items: externalItems,
  addItem: externalAddItem,
  removeItem: externalRemoveItem,
  updateItem: externalUpdateItem,
  hideItemsSection = false
}) => {
  const { customers, products } = useData();
  
  // Determine if we're using external or internal item management
  const usingExternalItems = React.useMemo(() => 
    externalItems !== undefined && 
    externalAddItem !== undefined && 
    externalRemoveItem !== undefined && 
    externalUpdateItem !== undefined,
  [externalItems, externalAddItem, externalRemoveItem, externalUpdateItem]);
  
  // Use memoized empty array for initialItems to prevent re-rendering
  const initialItems = React.useMemo(() => order?.items || [], [order?.items]);
  
  // Use the useOrderItems hook directly with memoized initialItems
  const { 
    items: internalItems, 
    addItem: internalAddItem, 
    removeItem: internalRemoveItem, 
    updateItem: internalUpdateItem,
    resetItems 
  } = useOrderItems(initialItems);
  
  // Use the appropriate items and functions based on props
  const items = usingExternalItems ? externalItems : internalItems;
  const addItem = usingExternalItems ? externalAddItem : internalAddItem;
  const removeItem = usingExternalItems ? externalRemoveItem : internalRemoveItem;
  const updateItem = usingExternalItems ? externalUpdateItem : internalUpdateItem;

  // Use our custom hook for form logic with the corrected parameter order
  const {
    form,
    isSubmitting,
    total,
    localDiscount,
    handleFormChange,
    handleDiscountChange,
    onSubmit
  } = useOrderFormLogic(
    items,         // required - items
    discount,      // optional with default - discount
    isManualClient, // optional with default - isManualClient
    order,         // optional - order
    onSubmitSuccess, // optional - onSubmitSuccess
    setFormDirty,   // optional - setFormDirty
    onTotalChange   // optional - onTotalChange
  );

  // Only reset items when order changes and we're not using external items
  useEffect(() => {
    if (order?.items && !usingExternalItems && initialItems.length > 0) {
      console.log("Resetting order items for editing:", initialItems);
      resetItems(initialItems);
    }
  }, [order, resetItems, usingExternalItems, initialItems]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" id="order-form">
        {/* Customer information section */}
        <CustomerFormSection
          form={form}
          customers={customers}
          onFormChange={handleFormChange}
          isManualClient={isManualClient}
        />

        {/* Order items section */}
        {!hideItemsSection && (
          <ItemsFormSection
            items={items}
            products={products}
            addItem={addItem}
            removeItem={removeItem}
            updateItem={updateItem}
            onFormChange={handleFormChange}
          />
        )}

        {/* Footer with submit buttons */}
        {!hideSubmitButtons && (
          <OrderFooter
            total={total}
            order={order}
            isSubmitting={isSubmitting}
            discount={localDiscount}
            onDiscountChange={handleDiscountChange}
          />
        )}
      </form>
    </Form>
  );
};

export default OrderForm;

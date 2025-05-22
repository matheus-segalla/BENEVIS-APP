
import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useData } from "@/context/DataContext";
import type { OrderItem } from "@/types/orders";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import OrderDialogHeader from "./OrderDialogHeader";
import OrderDialogContent from "./OrderDialogContent";
import OrderDialogFooter from "./OrderDialogFooter";
import ResponsiveOrderDialog from "./ResponsiveOrderDialog";
import { toast } from "sonner";
import { DialogTitle } from "@/components/ui/dialog";
import { useOrderFormLogic, OrderFormInputs } from "@/components/orders/form/useOrderFormLogic";

type CreateOrderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateOrderDialog: React.FC<CreateOrderDialogProps> = ({ isOpen, onClose }) => {
  const [isManualClient, setIsManualClient] = useState(false);
  const { products, addOrder } = useData();
  
  // Create an empty array once with useMemo to prevent unnecessary re-renders
  const initialItems = useMemo(() => [], []);
  
  // Use the hook for managing order items
  const { 
    items, 
    addItem, 
    removeItem, 
    updateItem,
    total: itemsTotal,
    resetItems 
  } = useOrderItems(initialItems);
  
  // Reset items when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      resetItems([]);
    }
  }, [isOpen, resetItems]);
  
  const [discount, setDiscount] = useState(0);
  const [dynamicTotal, setDynamicTotal] = useState(0);

  // Update dynamicTotal whenever itemsTotal changes
  useEffect(() => {
    console.log("CreateOrderDialog: itemsTotal mudou para", itemsTotal);
    setDynamicTotal(itemsTotal);
  }, [itemsTotal]);

  // Use the OrderFormLogic hook to manage the form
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
    undefined, // No existing order
    onClose, // Close dialog on success
    () => {}, // No need to set form dirty here
    setDynamicTotal, // Update total on change
    addOrder, // Pass the addOrder function
    undefined, // No need for updateOrder
    undefined // No need for fetchCustomers
  );

  // Handle discount change
  const handleDiscountChangeLocal = useCallback((value: number) => {
    setDiscount(value);
    handleDiscountChange(value);
  }, [handleDiscountChange]);
  
  return (
    <ResponsiveOrderDialog isOpen={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogTitle className="sr-only">Novo Pedido</DialogTitle>
      
      <OrderDialogHeader 
        title="Novo Pedido"
        isManualClient={isManualClient}
        setIsManualClient={setIsManualClient}
        onClose={onClose}
        showClientSwitch={true}
      />
      
      <OrderDialogContent
        onSubmitSuccess={onClose}
        setFormDirty={() => {}}
        isProcessingAction={isSubmitting}
        isManualClient={isManualClient}
        discount={discount}
        setTotal={setDynamicTotal}
        items={items}
        addItem={addItem}
        removeItem={removeItem}
        updateItem={updateItem}
        form={form} // Pass the form down to OrderDialogContent
      />
      
      <OrderDialogFooter
        total={dynamicTotal}
        isProcessingAction={isSubmitting}
        discount={discount}
        onDiscountChange={handleDiscountChangeLocal}
        onSubmit={form.handleSubmit(onSubmit)} // Use form.handleSubmit to process the submit
      />
    </ResponsiveOrderDialog>
  );
};

export default CreateOrderDialog;


import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useData } from "@/context/DataContext";
import type { OrderItem } from "@/types/orders";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import OrderDialogHeader from "./OrderDialogHeader";
import OrderDialogContent from "./OrderDialogContent";
import OrderDialogFooter from "./OrderDialogFooter";
import ResponsiveOrderDialog from "./ResponsiveOrderDialog";
import UnsavedChangesDialog from "./UnsavedChangesDialog";
import { toast } from "sonner";
import { DialogTitle } from "@/components/ui/dialog";
import { useOrderFormLogic, OrderFormInputs } from "@/hooks/orders/useOrderFormLogic";
import { useCreateOrderProtection } from "@/hooks/orders/useCreateOrderProtection";
import { useOrderSubmit } from "@/hooks/orders/useOrderSubmit";

type CreateOrderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateOrderDialog: React.FC<CreateOrderDialogProps> = ({ isOpen, onClose }) => {
  const [isManualClient, setIsManualClient] = useState(false);
  const { products, addOrder, fetchCustomers } = useData();
  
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

  // Use the OrderFormLogic hook to manage the form with corrected parameters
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
    setDynamicTotal // Update total on change
  );

  // Use the unified order submission logic
  const { isSubmitting: isSubmittingOrder, submitOrder } = useOrderSubmit({
    addOrder,
    updateOrder: () => Promise.resolve(false) // Not used for creation
  });

  // Use the protection hook
  const {
    showConfirmDialog,
    setShowConfirmDialog,
    handleOpenChange,
    handleConfirmClose,
    handleCancelClose,
  } = useCreateOrderProtection(isOpen, onClose, items, discount, form);

  // Handle discount change
  const handleDiscountChangeLocal = useCallback((value: number) => {
    setDiscount(value);
    handleDiscountChange(value);
  }, [handleDiscountChange]);

  // Custom submit handler with validation using the unified logic
  const handleSubmit = form.handleSubmit(async (formData) => {
    // Validate client information
    if (isManualClient) {
      if (!formData.customer_name || formData.customer_name.trim() === '') {
        toast.error("Nome do cliente é obrigatório");
        return;
      }
      if (!formData.customer_phone || formData.customer_phone.trim() === '') {
        toast.error("Telefone do cliente é obrigatório");
        return;
      }
    } else if (!formData.customer_id) {
      toast.error("Selecione um cliente");
      return;
    }

    if (items.length === 0) {
      toast.error("Adicione pelo menos um item ao pedido", {
        description: "O pedido não pode ser criado sem itens",
      });
      return;
    }

    // Create a proper Date object from the form's date string
    const dateParts = formData.order_date.split('-');
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1; // Months are 0-indexed
    const day = parseInt(dateParts[2], 10);
    
    // Create date with noon time to avoid timezone issues
    const orderDateObj = new Date(year, month, day, 12, 0, 0);

    // Prepare form values for submission
    const formValues = {
      customer_name: formData.customer_name,
      customer_phone: formData.customer_phone,
      customer_address: formData.customer_address,
      order_date: orderDateObj,
      observation: formData.observation,
      seller: formData.seller as 'matheus' | 'marcos' | 'vinicius' | 'alexandre' | null
    };

    // Submit using the unified logic that handles customer creation
    const success = await submitOrder(
      formValues,
      items,
      dynamicTotal,
      undefined, // No existing order
      isManualClient,
      fetchCustomers // This will refresh the customer list after creating a customer
    );

    if (success) {
      onClose();
    }
  });
  
  return (
    <>
      <ResponsiveOrderDialog isOpen={isOpen} onOpenChange={handleOpenChange}>
        <DialogTitle className="sr-only">Novo Pedido</DialogTitle>
        
        <OrderDialogHeader 
          title="Novo Pedido"
          isManualClient={isManualClient}
          setIsManualClient={setIsManualClient}
          onClose={() => handleOpenChange(false)}
          showClientSwitch={true}
        />
        
        <OrderDialogContent
          onSubmitSuccess={onClose}
          setFormDirty={() => {}}
          isProcessingAction={isSubmittingOrder}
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
          isProcessingAction={isSubmittingOrder}
          discount={discount}
          onDiscountChange={handleDiscountChangeLocal}
          onSubmit={handleSubmit} // Use enhanced submit handler with validation
        />
      </ResponsiveOrderDialog>

      {/* Confirmation Dialog for Unsaved Changes */}
      <UnsavedChangesDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmClose}
        onCancel={handleCancelClose}
      />
    </>
  );
};

export default CreateOrderDialog;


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
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";

type CreateOrderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateOrderDialog: React.FC<CreateOrderDialogProps> = ({ isOpen, onClose }) => {
  const [isManualClient, setIsManualClient] = useState(false);
  const { products, addOrder, fetchCustomers } = useData();
  
  // Use unsaved changes hook
  const {
    hasUnsavedChanges,
    showConfirmDialog,
    setShowConfirmDialog,
    markAsChanged,
    markAsSaved,
    handleCloseAttempt,
    handleConfirmClose,
    handleCancelClose
  } = useUnsavedChanges(isOpen);
  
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
      markAsSaved();
    }
  }, [isOpen, resetItems, markAsSaved]);
  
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
    () => {
      markAsSaved();
      onClose();
    }, // Close dialog on success
    markAsChanged, // Mark as changed when form changes
    setDynamicTotal, // Update total on change
    addOrder, // Pass the addOrder function
    undefined, // No need for updateOrder
    fetchCustomers // Pass fetchCustomers directly
  );

  // Enhanced add item function that marks as changed
  const handleAddItem = useCallback((item: Omit<OrderItem, "id" | "order_id">) => {
    const result = addItem(item);
    if (result) {
      markAsChanged();
    }
    return result;
  }, [addItem, markAsChanged]);

  // Enhanced remove item function that marks as changed
  const handleRemoveItem = useCallback((index: number) => {
    const result = removeItem(index);
    if (result) {
      markAsChanged();
    }
    return result;
  }, [removeItem, markAsChanged]);

  // Enhanced update item function that marks as changed
  const handleUpdateItem = useCallback((index: number, updates: Partial<OrderItem>) => {
    const result = updateItem(index, updates);
    markAsChanged();
    return result;
  }, [updateItem, markAsChanged]);

  // Handle discount change
  const handleDiscountChangeLocal = useCallback((value: number) => {
    setDiscount(value);
    handleDiscountChange(value);
    markAsChanged();
  }, [handleDiscountChange, markAsChanged]);

  // Custom submit handler with validation
  const handleSubmit = form.handleSubmit((formData) => {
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

    // Proceed with submission
    onSubmit(formData);
  });

  // Handle close attempt
  const handleCloseAttemptLocal = () => {
    return handleCloseAttempt(onClose);
  };

  // Handle confirm close
  const handleConfirmCloseLocal = () => {
    handleConfirmClose(onClose);
  };
  
  return (
    <>
      <ResponsiveOrderDialog 
        isOpen={isOpen} 
        onOpenChange={(open) => !open && handleCloseAttemptLocal()}
        preventCloseOnOutsideClick={hasUnsavedChanges}
        onCloseAttempt={handleCloseAttemptLocal}
      >
        <DialogTitle className="sr-only">Novo Pedido</DialogTitle>
        
        <OrderDialogHeader 
          title="Novo Pedido"
          isManualClient={isManualClient}
          setIsManualClient={(value) => {
            setIsManualClient(value);
            markAsChanged();
          }}
          onClose={handleCloseAttemptLocal}
          showClientSwitch={true}
        />
        
        <OrderDialogContent
          onSubmitSuccess={() => {
            markAsSaved();
            onClose();
          }}
          setFormDirty={markAsChanged}
          isProcessingAction={isSubmitting}
          isManualClient={isManualClient}
          discount={discount}
          setTotal={setDynamicTotal}
          items={items}
          addItem={handleAddItem}
          removeItem={handleRemoveItem}
          updateItem={handleUpdateItem}
          form={form} // Pass the form down to OrderDialogContent
        />
        
        <OrderDialogFooter
          total={dynamicTotal}
          isProcessingAction={isSubmitting}
          discount={discount}
          onDiscountChange={handleDiscountChangeLocal}
          onSubmit={handleSubmit} // Use enhanced submit handler with validation
        />
      </ResponsiveOrderDialog>

      {/* Confirmation Dialog */}
      <UnsavedChangesDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmCloseLocal}
        onCancel={handleCancelClose}
      />
    </>
  );
};

export default CreateOrderDialog;


import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useData } from "@/context/DataContext";
import type { OrderItem } from "@/types/orders";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import OrderDialogHeader from "./OrderDialogHeader";
import OrderDialogContent from "./OrderDialogContent";
import OrderDialogFooter from "./OrderDialogFooter";
import ResponsiveOrderDialog from "./ResponsiveOrderDialog";
import UnsavedChangesDialog from "./UnsavedChangesDialog";
import QuickCustomerForm from "./QuickCustomerForm";
import { toast } from "sonner";
import { DialogTitle } from "@/components/ui/dialog";
import { useOrderFormLogic, OrderFormInputs } from "@/hooks/orders/useOrderFormLogic";
import { useCreateOrderProtection } from "@/hooks/orders/useCreateOrderProtection";

type CreateOrderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateOrderDialog: React.FC<CreateOrderDialogProps> = ({ isOpen, onClose }) => {
  const [isManualClient, setIsManualClient] = useState(false);
  const [isQuickCustomerFormOpen, setIsQuickCustomerFormOpen] = useState(false);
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
    fetchCustomers // Pass fetchCustomers directly
  );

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

  // Handle quick customer creation
  const handleCreateCustomer = useCallback(() => {
    setIsQuickCustomerFormOpen(true);
  }, []);

  const handleQuickCustomerFormClose = useCallback(() => {
    setIsQuickCustomerFormOpen(false);
  }, []);

  const handleCustomerCreated = useCallback(async (customerId: string) => {
    // Refresh customers list
    await fetchCustomers();
    
    // Find the new customer and show success message
    toast.success("Cliente cadastrado e selecionado automaticamente!");
    
    // Make sure isManualClient is false so the customer shows as selected
    setIsManualClient(false);
    
    // The customer selection will be handled by the CustomerSection component
  }, [fetchCustomers]);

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
  
  return (
    <>
      <ResponsiveOrderDialog 
        isOpen={isOpen} 
        onOpenChange={handleOpenChange}
        title="Novo Pedido"
        description="Criar um novo pedido de venda"
      >
        <DialogTitle className="sr-only">Novo Pedido</DialogTitle>
        
        <OrderDialogHeader 
          title="Novo Pedido"
          isManualClient={isManualClient}
          setIsManualClient={setIsManualClient}
          onClose={() => handleOpenChange(false)}
          showClientSwitch={true}
          onCreateCustomer={handleCreateCustomer}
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
          onCustomerCreated={handleCustomerCreated}
        />
        
        <OrderDialogFooter
          total={dynamicTotal}
          isProcessingAction={isSubmitting}
          discount={discount}
          onDiscountChange={handleDiscountChangeLocal}
          onSubmit={handleSubmit} // Use enhanced submit handler with validation
        />
      </ResponsiveOrderDialog>

      {/* Quick Customer Form Dialog */}
      <QuickCustomerForm
        isOpen={isQuickCustomerFormOpen}
        onClose={handleQuickCustomerFormClose}
        onCustomerCreated={handleCustomerCreated}
      />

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


import React, { useMemo } from "react";
import type { Order } from "@/types/orders";
import { useOrderDialog } from "@/hooks/orders/useOrderDialog";
import OrderDialogHeader from "./OrderDialogHeader";
import OrderDialogContent from "./OrderDialogContent";
import OrderDialogFooter from "./OrderDialogFooter";
import ResponsiveOrderDialog from "./ResponsiveOrderDialog";
import UnsavedChangesDialog from "./UnsavedChangesDialog";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import { DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";

type EditOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order?: Order;
  onSubmitSuccess?: () => void;
  isProcessingAction?: boolean;
};

const EditOrderDialog = ({
  isOpen,
  onOpenChange,
  order,
  onSubmitSuccess,
  isProcessingAction = false
}: EditOrderDialogProps) => {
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

  const {
    formDirty,
    setFormDirty,
    isManualClient,
    setIsManualClient,
    discount,
    dynamicTotal,
    isSubmitting,
    handleDiscountChange,
    handleTotalChange,
    handleSubmit: originalSubmit
  } = useOrderDialog(isOpen, onOpenChange, order);
  
  // Memoize initialItems to prevent re-renders
  const initialItems = useMemo(() => order?.items || [], [order?.items]);
  
  // Add useOrderItems for item management with memoized initial items
  const { 
    items, 
    addItem, 
    removeItem, 
    updateItem 
  } = useOrderItems(initialItems);

  // Enhanced item handlers that mark as changed
  const handleAddItem = (item: Omit<import("@/types/orders").OrderItem, "id" | "order_id">) => {
    const result = addItem(item);
    if (result) {
      markAsChanged();
    }
    return result;
  };

  const handleRemoveItem = (index: number) => {
    const result = removeItem(index);
    if (result) {
      markAsChanged();
    }
    return result;
  };

  const handleUpdateItem = (index: number, updates: Partial<import("@/types/orders").OrderItem>) => {
    const result = updateItem(index, updates);
    markAsChanged();
    return result;
  };

  // Enhanced form dirty setter
  const handleSetFormDirty = (dirty: boolean) => {
    setFormDirty(dirty);
    if (dirty) {
      markAsChanged();
    }
  };

  // Enhanced discount change handler
  const handleDiscountChangeLocal = (value: number) => {
    handleDiscountChange(value);
    markAsChanged();
  };

  // Enhanced submit handler with client validation
  const handleSubmit = async () => {
    // Get the form data from the form element
    const formElement = document.getElementById('order-form') as HTMLFormElement;
    if (!formElement) {
      toast.error("Formulário não encontrado");
      return;
    }
    
    const formData = new FormData(formElement);
    const customerId = formData.get('customer_id') as string;
    const customerName = formData.get('customer_name') as string;
    const customerPhone = formData.get('customer_phone') as string;
    const customerAddress = formData.get('customer_address') as string;
    const seller = formData.get('seller') as string;
    
    // Validate seller
    if (!seller) {
      toast.error("Selecione um vendedor");
      return;
    }
    
    // Para pedidos existentes que já têm cliente associado, não precisamos revalidar
    const hasExistingCustomer = order && (order.customer_id || order.customer);
    
    // Se NÃO é cliente manual e não tem ID de cliente e não é um pedido existente com cliente
    if (!isManualClient && !customerId && !hasExistingCustomer) {
      toast.error("Por favor, selecione um cliente");
      return;
    }
    
    // Se É cliente manual, verifica os campos
    if (isManualClient) {
      if (!customerName || customerName.trim() === '') {
        toast.error("Nome do cliente é obrigatório");
        return;
      }
      
      if (!customerPhone || customerPhone.trim() === '') {
        toast.error("Telefone do cliente é obrigatório");
        return;
      }
    }
    
    if (items.length === 0) {
      toast.error("Adicione pelo menos um item ao pedido", {
        description: "O pedido não pode ser criado sem itens",
      });
      return;
    }
    
    console.log("EditOrderDialog: Submetendo pedido com", items.length, "itens");
    
    // Mark as saved before submitting
    markAsSaved();
    
    // Execute o submit original
    originalSubmit();
  };

  // Handle close attempt
  const handleCloseAttemptLocal = () => {
    return handleCloseAttempt(() => onOpenChange(false));
  };

  // Handle confirm close
  const handleConfirmCloseLocal = () => {
    handleConfirmClose(() => onOpenChange(false));
  };

  const title = order ? "Editar Pedido" : "Novo Pedido";
  const isButtonDisabled = isProcessingAction || isSubmitting;

  console.log("EditOrderDialog: Renderizando com", items.length, "itens");

  return (
    <>
      <ResponsiveOrderDialog 
        isOpen={isOpen} 
        onOpenChange={(open) => !open && handleCloseAttemptLocal()}
        preventCloseOnOutsideClick={hasUnsavedChanges}
        onCloseAttempt={handleCloseAttemptLocal}
      >
        <DialogTitle className="sr-only">{title}</DialogTitle>
        
        <OrderDialogHeader 
          title={title}
          isManualClient={isManualClient}
          setIsManualClient={(value) => {
            setIsManualClient(value);
            markAsChanged();
          }}
          onClose={handleCloseAttemptLocal}
          showClientSwitch={!order || !order.customer_id}
        />
        
        <OrderDialogContent
          order={order}
          onSubmitSuccess={() => {
            markAsSaved();
            if (onSubmitSuccess) onSubmitSuccess();
          }}
          setFormDirty={handleSetFormDirty}
          isProcessingAction={isButtonDisabled}
          isManualClient={isManualClient}
          discount={discount}
          setTotal={handleTotalChange}
          items={items}
          addItem={handleAddItem}
          removeItem={handleRemoveItem}
          updateItem={handleUpdateItem}
        />
        
        <OrderDialogFooter 
          total={dynamicTotal}
          isProcessingAction={isButtonDisabled}
          discount={discount}
          onDiscountChange={handleDiscountChangeLocal}
          onSubmit={handleSubmit}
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

export default EditOrderDialog;

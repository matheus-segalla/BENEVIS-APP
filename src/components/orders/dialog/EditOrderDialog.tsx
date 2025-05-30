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
import { validateOrderItems } from "@/utils/orderItemsValidation";
import { showSellerValidationToast } from "@/utils/sellerNotification";
import { useIsNativeApp } from "@/hooks/useIsNativeApp";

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
  const isNativeApp = useIsNativeApp();
  
  const {
    formDirty,
    setFormDirty,
    isManualClient,
    setIsManualClient,
    discount,
    dynamicTotal,
    isSubmitting,
    showConfirmDialog,
    setShowConfirmDialog,
    handleOpenChange,
    handleConfirmClose,
    handleCancelClose,
    handleDiscountChange,
    handleTotalChange,
    handleSubmit: originalSubmit
  } = useOrderDialog(isOpen, onOpenChange, order);
  
  // Memoize initialItems to prevent re-renders and ensure they're clean
  const initialItems = useMemo(() => {
    const items = order?.items || [];
    console.log("EditOrderDialog: Carregando itens iniciais:", items.length);
    return items;
  }, [order?.items]);
  
  // Add useOrderItems for item management with memoized initial items
  const { 
    items, 
    addItem, 
    removeItem, 
    updateItem,
    validateItems
  } = useOrderItems(initialItems);

  // Enhanced submit handler with comprehensive validation
  const handleSubmit = async () => {
    console.log("EditOrderDialog: Iniciando validação para submit");
    
    // Validate items first
    const itemsValid = validateItems();
    if (!itemsValid) {
      toast.error("Existem problemas com os itens do pedido", {
        description: "Verifique se há itens duplicados ou inválidos"
      });
      return;
    }

    // Additional validation for duplicate items
    const validation = validateOrderItems(items);
    if (!validation.isValid) {
      console.error("EditOrderDialog: Validação de itens falhou:", validation.errors);
      toast.error("Itens duplicados detectados", {
        description: "Por favor, remova os itens duplicados antes de salvar"
      });
      return;
    }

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
    
    // Validate seller with platform-specific message
    if (!seller) {
      showSellerValidationToast(isNativeApp);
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
    
    console.log("EditOrderDialog: Todas as validações passaram, submetendo pedido com", items.length, "itens");
    
    // Execute o submit original
    originalSubmit();
  };

  const title = order ? "Editar Pedido" : "Novo Pedido";
  const isButtonDisabled = isProcessingAction || isSubmitting;

  console.log("EditOrderDialog: Renderizando com", items.length, "itens válidos");

  return (
    <>
      <ResponsiveOrderDialog isOpen={isOpen} onOpenChange={handleOpenChange}>
        <DialogTitle className="sr-only">{title}</DialogTitle>
        
        <OrderDialogHeader 
          title={title}
          isManualClient={isManualClient}
          setIsManualClient={setIsManualClient}
          onClose={() => handleOpenChange(false)}
          showClientSwitch={!order || !order.customer_id}
        />
        
        <OrderDialogContent
          order={order}
          onSubmitSuccess={onSubmitSuccess}
          setFormDirty={setFormDirty}
          isProcessingAction={isButtonDisabled}
          isManualClient={isManualClient}
          discount={discount}
          setTotal={handleTotalChange}
          items={items}
          addItem={addItem}
          removeItem={removeItem}
          updateItem={updateItem}
        />
        
        <OrderDialogFooter 
          total={dynamicTotal}
          isProcessingAction={isButtonDisabled}
          discount={discount}
          onDiscountChange={handleDiscountChange}
          onSubmit={handleSubmit}
        />
      </ResponsiveOrderDialog>

      {/* Confirmation Dialog */}
      <UnsavedChangesDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmClose}
        onCancel={handleCancelClose}
      />
    </>
  );
};

export default EditOrderDialog;

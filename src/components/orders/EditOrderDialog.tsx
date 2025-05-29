
import React, { useMemo } from "react";
import type { Order } from "@/types/orders";
import { useOrderDialog } from "@/hooks/orders/useOrderDialog";
import OrderDialogHeader from "./dialog/OrderDialogHeader";
import OrderDialogContent from "./dialog/OrderDialogContent";
import OrderDialogFooter from "./dialog/OrderDialogFooter";
import ResponsiveOrderDialog from "./dialog/ResponsiveOrderDialog";
import UnsavedChangesDialog from "./dialog/UnsavedChangesDialog";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import { useOrderSubmit } from "@/hooks/orders/useOrderSubmit";
import { useData } from "@/context/DataContext";
import { DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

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
  const { addOrder, updateOrder, fetchCustomers } = useData();
  
  const {
    formDirty,
    setFormDirty,
    isManualClient,
    setIsManualClient,
    discount,
    dynamicTotal,
    showConfirmDialog,
    setShowConfirmDialog,
    handleOpenChange,
    handleConfirmClose,
    handleCancelClose,
    handleDiscountChange,
    handleTotalChange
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

  // Use the unified order submission logic
  const { isSubmitting, submitOrder } = useOrderSubmit({
    addOrder,
    updateOrder
  });

  // Enhanced submit handler with unified logic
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
    const observation = formData.get('observation') as string;
    const orderDate = formData.get('order_date') as string;
    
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
    
    // Create a proper Date object from the form's date string
    const dateParts = orderDate.split('-');
    const year = parseInt(dateParts[0], 10);
    const month = parseInt(dateParts[1], 10) - 1; // Months are 0-indexed
    const day = parseInt(dateParts[2], 10);
    
    // Create date with noon time to avoid timezone issues
    const orderDateObj = new Date(year, month, day, 12, 0, 0);
    
    // Prepare form values for submission
    const formValues = {
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_address: customerAddress,
      order_date: orderDateObj,
      observation: observation,
      seller: seller as 'matheus' | 'marcos' | 'vinicius' | 'alexandre' | null
    };
    
    // Submit using the unified logic that handles customer creation
    const success = await submitOrder(
      formValues,
      items,
      dynamicTotal,
      order,
      isManualClient,
      fetchCustomers // This will refresh the customer list after creating a customer
    );
    
    if (success && onSubmitSuccess) {
      onSubmitSuccess();
    }
  };

  const title = order ? "Editar Pedido" : "Novo Pedido";
  const isButtonDisabled = isProcessingAction || isSubmitting;

  console.log("EditOrderDialog: Renderizando com", items.length, "itens");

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

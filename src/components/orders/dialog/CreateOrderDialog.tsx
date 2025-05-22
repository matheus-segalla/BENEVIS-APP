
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

type CreateOrderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateOrderDialog: React.FC<CreateOrderDialogProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { products, addOrder } = useData();
  const [isManualClient, setIsManualClient] = useState(false);
  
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

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    console.log("CreateOrderDialog: Tentando enviar pedido com", items.length, "itens");
    
    // Get the form data from the form element
    const formElement = document.getElementById('order-form') as HTMLFormElement;
    if (!formElement) {
      toast.error("Formulário não encontrado");
      return;
    }
    
    const formData = Object.fromEntries(new FormData(formElement));
    
    // Verifica se tem cliente selecionado
    const customerId = formData.customer_id as string;
    const customerName = formData.customer_name as string;
    const customerPhone = formData.customer_phone as string;
    const customerAddress = formData.customer_address as string;
    const seller = formData.seller as string;
    
    // Verify seller is selected
    if (!seller) {
      toast.error("Por favor, selecione um vendedor");
      return;
    }
    
    // Se NÃO é cliente manual, verifica se tem ID de cliente
    if (!isManualClient && !customerId) {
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
      
      if (!customerAddress || customerAddress.trim() === '') {
        toast.error("Endereço do cliente é obrigatório");
        return;
      }
    }
    
    if (items.length === 0) {
      toast("Adicione pelo menos um item ao pedido", {
        description: "O pedido não pode ser criado sem itens",
        duration: 3000,
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      // Create order data with all required fields
      const orderData = {
        order_date: new Date(), 
        customer_id: isManualClient ? undefined : formData.customer_id as string,
        total: dynamicTotal - discount,
        discount: discount > 0 ? discount : undefined,
        customer: isManualClient ? {
          name: customerName,
          phone: customerPhone,
          address: customerAddress
        } : undefined,
        observation: formData.observation as string || undefined,
        seller: formData.seller as string // Always use the form-selected seller
      };
      
      console.log("CreateOrderDialog: Enviando pedido com dados:", orderData);
      console.log("CreateOrderDialog: Itens do pedido:", items);
      
      const result = await addOrder(orderData, items);
      if (result) {
        toast.success("Pedido criado com sucesso");
        onClose();
      }
    } catch (error) {
      console.error("Erro ao criar pedido:", error);
      toast.error("Erro ao criar pedido");
    } finally {
      setIsSubmitting(false);
    }
  }, [items, dynamicTotal, discount, isManualClient, addOrder, onClose]);
  
  const handleDiscountChange = useCallback((value: number) => {
    setDiscount(value);
  }, []);
  
  const handleTotalChange = useCallback((total: number) => {
    setDynamicTotal(total);
  }, []);
  
  console.log("CreateOrderDialog: Renderizando com", items.length, "itens");
  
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
        setTotal={handleTotalChange}
        items={items}
        addItem={addItem}
        removeItem={removeItem}
        updateItem={updateItem}
      />
      
      <OrderDialogFooter
        total={dynamicTotal}
        isProcessingAction={isSubmitting}
        discount={discount}
        onDiscountChange={handleDiscountChange}
        onSubmit={handleSubmit}
      />
    </ResponsiveOrderDialog>
  );
};

export default CreateOrderDialog;

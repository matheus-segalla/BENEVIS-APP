
import React, { useState, useMemo, useCallback } from "react";
import { useData } from "@/context/DataContext";
import type { OrderItem } from "@/types/orders";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import OrderDialogHeader from "./OrderDialogHeader";
import OrderDialogContent from "./OrderDialogContent";
import OrderDialogFooter from "./OrderDialogFooter";
import ResponsiveOrderDialog from "./ResponsiveOrderDialog";
import { toast } from "sonner";
import OrderItemSelector from "../OrderItemSelector";

type CreateOrderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateOrderDialog: React.FC<CreateOrderDialogProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addOrder, products } = useData();
  const [isManualClient, setIsManualClient] = useState(false);
  
  // Use useMemo to prevent re-creation of empty array on each render
  const emptyItems = useMemo(() => [], []);
  const { items, addItem, removeItem, updateItem } = useOrderItems(emptyItems);
  
  const [discount, setDiscount] = useState(0);
  const [dynamicTotal, setDynamicTotal] = useState(0);

  // Memoize callbacks to prevent unnecessary re-renders
  const handleSubmit = useCallback(async () => {
    if (items.length === 0) {
      toast("Adicione pelo menos um item ao pedido", {
        description: "O pedido não pode ser criado sem itens",
        duration: 3000,
      });
      return;
    }
    
    // Get the form data from the form element
    const formElement = document.getElementById('order-form') as HTMLFormElement;
    if (!formElement) {
      toast.error("Formulário não encontrado");
      return;
    }
    
    const formData = Object.fromEntries(new FormData(formElement));
    
    setIsSubmitting(true);
    try {
      // Create order data with all required fields
      const orderData = {
        order_date: new Date(), // Add current date as order_date
        customer_id: formData.customer_id as string || undefined,
        total: dynamicTotal - discount,
        discount: discount > 0 ? discount : undefined,
        customer: isManualClient ? {
          name: formData.customer_name as string || '',
          address: formData.customer_address as string || '',
          phone: formData.customer_phone as string || ''
        } : undefined,
        observation: formData.observation as string || undefined
      };
      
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

  // Handle direct item addition from OrderItemSelector
  const handleAddItem = useCallback((newItem: Omit<OrderItem, "id" | "order_id">) => {
    const success = addItem(newItem);
    return success;
  }, [addItem]);
  
  return (
    <ResponsiveOrderDialog isOpen={isOpen} onOpenChange={(open) => !open && onClose()}>
      <OrderDialogHeader 
        title="Novo Pedido"
        isManualClient={isManualClient}
        setIsManualClient={setIsManualClient}
        onClose={onClose}
        showClientSwitch={true}
      />

      <div className="flex-1 overflow-auto px-6 pb-6">
        <OrderItemSelector 
          products={products}
          onAddItem={handleAddItem}
          isDisabled={isSubmitting}
        />
      </div>
      
      <OrderDialogContent
        onSubmitSuccess={onClose}
        setFormDirty={() => {}}
        isProcessingAction={isSubmitting}
        isManualClient={isManualClient}
        discount={discount}
        setTotal={handleTotalChange}
        // Pass the item management functions to OrderDialogContent
        items={items}
        addItem={addItem}
        removeItem={removeItem}
        updateItem={updateItem}
        hideItemsSection={true} // Hide the ItemSelector in OrderForm since we're using our own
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

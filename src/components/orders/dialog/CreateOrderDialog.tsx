
import React, { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import type { OrderItem } from "@/types/orders";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import OrderDialogHeader from "./OrderDialogHeader";
import OrderDialogContent from "./OrderDialogContent";
import OrderDialogFooter from "./OrderDialogFooter";
import ResponsiveOrderDialog from "./ResponsiveOrderDialog";
import { toast } from "sonner";
import OrderItemSelector from "../OrderItemSelector";
import OrderItemsList from "../OrderItemsList";

type CreateOrderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateOrderDialog: React.FC<CreateOrderDialogProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addOrder, products } = useData();
  const [isManualClient, setIsManualClient] = useState(false);
  const { items, total, addItem, removeItem, updateItem } = useOrderItems([]);
  const [discount, setDiscount] = useState(0);
  const [dynamicTotal, setDynamicTotal] = useState(0);

  // Update dynamic total whenever items change
  useEffect(() => {
    setDynamicTotal(total);
  }, [total]);

  const handleSubmit = async () => {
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
  };
  
  const handleDiscountChange = (value: number) => {
    setDiscount(value);
  };
  
  const handleTotalChange = (total: number) => {
    setDynamicTotal(total);
  };

  return (
    <ResponsiveOrderDialog isOpen={isOpen} onOpenChange={(open) => !open && onClose()}>
      <OrderDialogHeader 
        title="Novo Pedido"
        isManualClient={isManualClient}
        setIsManualClient={setIsManualClient}
        onClose={onClose}
        showClientSwitch={true}
      />
      
      <div className="flex-1 overflow-auto px-6 pb-6 space-y-6">
        {/* Form para dados do cliente */}
        <OrderDialogContent
          onSubmitSuccess={onClose}
          setFormDirty={() => {}}
          isProcessingAction={isSubmitting}
          isManualClient={isManualClient}
          discount={discount}
          setTotal={handleTotalChange}
          hideItemsSection={true} // Ocultar a seção de produtos do OrderDialogContent
        />
        
        {/* Seção de seleção e adição de produtos */}
        <div className="space-y-6">
          <OrderItemSelector 
            products={products} 
            onAddItem={(item) => {
              const success = addItem(item);
              return success;
            }}
          />

          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2">Itens do Pedido</h3>
            <OrderItemsList
              items={items}
              products={products}
              onRemoveItem={removeItem}
              onUpdateItem={updateItem}
              isEditable={true}
            />
          </div>
        </div>
      </div>
      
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

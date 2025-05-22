
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";

type OrderSubmitOptions = {
  addOrder: (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<Order | null>;
  updateOrder: (orderId: string, orderData: Partial<Order>, items: OrderItem[]) => Promise<boolean>;
};

export const useOrderSubmit = ({ addOrder, updateOrder }: OrderSubmitOptions) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const findOrCreateCustomer = async (customerData: { name: string; phone: string; address: string }) => {
    try {
      const { data: existingCustomers, error: searchError } = await supabase
        .from('customers')
        .select('id, name, phone, address')
        .eq('name', customerData.name)
        .eq('phone', customerData.phone);

      if (searchError) throw searchError;

      if (existingCustomers && existingCustomers.length > 0) {
        if (existingCustomers[0].address !== customerData.address) {
          await supabase
            .from('customers')
            .update({ address: customerData.address })
            .eq('id', existingCustomers[0].id);
        }
        return existingCustomers[0].id;
      }

      const { data: newCustomer, error: createError } = await supabase
        .from('customers')
        .insert(customerData)
        .select('id')
        .single();

      if (createError) throw createError;
      return newCustomer.id;
    } catch (error) {
      console.error("Error handling customer:", error);
      throw error;
    }
  };

  const submitOrder = async (
    formValues: {
      customer_name: string;
      customer_phone: string;
      customer_address: string;
      order_date: Date;
      observation?: string;
      seller: 'matheus' | 'marcos' | 'vinicius' | 'alexandre' | null;
    },
    items: OrderItem[],
    total: number,
    existingOrder?: Order,
    isManualClient: boolean = false,
    onCustomerCreated?: () => void
  ) => {
    if (items.length === 0) {
      toast("Adicione pelo menos um item ao pedido", {
        description: "O pedido não pode ser criado sem itens",
        duration: 3000,
      });
      return false;
    }
    
    // Validate that seller is selected
    if (!formValues.seller) {
      toast.error("Selecione um vendedor", {
        description: "É necessário selecionar um vendedor para salvar o pedido"
      });
      return false;
    }

    setIsSubmitting(true);

    try {
      // Create or find customer, even if it's manual
      let customerId;
      try {
        customerId = await findOrCreateCustomer({
          name: formValues.customer_name,
          phone: formValues.customer_phone,
          address: formValues.customer_address,
        });
      } catch (error) {
        console.error("Erro ao processar cliente:", error);
        customerId = null;
      }

      // Calculate final total (already includes discount)
      const orderData: Partial<Order> = {
        customer_id: customerId,
        order_date: formValues.order_date,
        total,
        discount: existingOrder?.discount,
        observation: formValues.observation,
        seller: formValues.seller, // Use selected seller
        customer: isManualClient
          ? {
            name: formValues.customer_name,
            phone: formValues.customer_phone,
            address: formValues.customer_address,
          }
          : undefined,
      };

      let success;
      
      if (existingOrder?.id) {
        console.log("Atualizando pedido existente:", existingOrder.id, "com dados:", orderData);
        console.log("Itens a atualizar:", items);
        // For updates, we keep the existing items' IDs
        success = await updateOrder(existingOrder.id, orderData, items);
        console.log("Resultado da atualização:", success);
      } else {
        // For new orders, we strip the IDs from items
        const sanitizedItems = items.map(({ id, order_id, product, ...rest }) => rest);
        const newOrder = await addOrder(orderData as Omit<Order, "id">, sanitizedItems);
        success = !!newOrder;
      }

      if (success) {
        // Always refresh the customer list after creating a customer
        if (typeof onCustomerCreated === "function") {
          onCustomerCreated();
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Erro ao salvar pedido");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    submitOrder
  };
};

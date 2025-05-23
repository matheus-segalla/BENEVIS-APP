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
      console.log("Procurando ou criando cliente:", customerData);
      
      // Validation before proceeding
      if (!customerData.name || customerData.name.trim() === '') {
        console.error("Nome do cliente é obrigatório");
        throw new Error("Nome do cliente é obrigatório");
      }

      // First try to find if customer exists
      const { data: existingCustomers, error: searchError } = await supabase
        .from('customers')
        .select('id, name, phone, address')
        .eq('name', customerData.name)
        .eq('phone', customerData.phone);

      if (searchError) {
        console.error("Erro ao buscar cliente existente:", searchError);
        throw searchError;
      }

      // If customer exists, update address if needed and return id
      if (existingCustomers && existingCustomers.length > 0) {
        console.log("Cliente encontrado:", existingCustomers[0]);
        
        if (existingCustomers[0].address !== customerData.address) {
          const { error: updateError } = await supabase
            .from('customers')
            .update({ address: customerData.address })
            .eq('id', existingCustomers[0].id);
            
          if (updateError) {
            console.error("Erro ao atualizar endereço do cliente:", updateError);
          }
        }
        
        return existingCustomers[0].id;
      }

      // If customer doesn't exist, create a new one
      console.log("Criando novo cliente:", customerData);
      const { data: newCustomer, error: createError } = await supabase
        .from('customers')
        .insert(customerData)
        .select('id')
        .single();

      if (createError) {
        console.error("Erro ao criar cliente:", createError);
        throw createError;
      }
      
      console.log("Novo cliente criado:", newCustomer);
      return newCustomer.id;
    } catch (error) {
      console.error("Erro ao processar cliente:", error);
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
      toast.error("Adicione pelo menos um item ao pedido", {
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
      // Always create or find customer for both manual clients AND existing customers
      let customerId;
      try {
        // For manual clients, always try to create/find in the database
        customerId = await findOrCreateCustomer({
          name: formValues.customer_name,
          phone: formValues.customer_phone,
          address: formValues.customer_address,
        });
        
        console.log("Cliente processado com ID:", customerId);
      } catch (error: any) {
        console.error("Erro ao processar cliente:", error);
        toast.error(`Erro ao processar cliente: ${error.message || 'Erro desconhecido'}`);
        return false;
      }

      // Ensure order_date is correctly handled (fix timezone issues)
      let orderDate: Date;
      if (formValues.order_date instanceof Date) {
        orderDate = formValues.order_date;
      } else {
        // Convert string to Date if needed
        orderDate = new Date(formValues.order_date);
      }

      // Calculate final total (already includes discount)
      const orderData: Partial<Order> = {
        customer_id: customerId,
        order_date: orderDate,
        total,
        discount: existingOrder?.discount,
        observation: formValues.observation,
        seller: formValues.seller,
        // Keep customer info for display purposes even though we now have customer_id
        customer: {
          name: formValues.customer_name,
          phone: formValues.customer_phone,
          address: formValues.customer_address,
        }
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
        console.log("Criando novo pedido com dados:", orderData);
        console.log("Itens a criar:", sanitizedItems);
        const newOrder = await addOrder(orderData as Omit<Order, "id">, sanitizedItems);
        success = !!newOrder;
        console.log("Resultado da criação:", success ? "Sucesso" : "Falha");
      }

      if (success) {
        // Always refresh the customer list after creating a customer
        if (typeof onCustomerCreated === "function") {
          onCustomerCreated();
        }
        
        toast.success(existingOrder?.id ? "Pedido atualizado com sucesso" : "Pedido criado com sucesso");
        return true;
      } else {
        toast.error(existingOrder?.id ? "Erro ao atualizar pedido" : "Erro ao criar pedido");
        return false;
      }
    } catch (error: any) {
      console.error("Erro ao salvar pedido:", error);
      toast.error(`Erro ao salvar pedido: ${error.message || 'Erro desconhecido'}`);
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

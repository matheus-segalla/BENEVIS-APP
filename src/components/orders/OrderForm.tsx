
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import type { Order, OrderItem } from "@/types/orders";
import OrderItemSelector from "./OrderItemSelector";
import OrderItemsList from "./OrderItemsList";
import OrderHeader from "./OrderHeader";
import OrderFooter from "./OrderFooter";
import { supabase } from "@/integrations/supabase/client";

const formSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  order_date: z.date(),
});

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
};

const OrderForm: React.FC<OrderFormProps> = ({ order, onSubmitSuccess }) => {
  const { customers, products, addOrder, updateOrder } = useData();
  const [items, setItems] = useState<OrderItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: order?.customer?.name || "",
      customer_phone: order?.customer?.phone || "",
      customer_address: order?.customer?.address || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
    },
  });

  useEffect(() => {
    if (order?.items) {
      setItems(order.items);
    }
  }, [order]);

  useEffect(() => {
    const newTotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    setTotal(newTotal);
  }, [items]);

  const handleAddItem = (newItem: Omit<OrderItem, "id">) => {
    console.log("Receiving new item in OrderForm:", newItem);
    
    try {
      // Add a temporary ID for UI purposes
      const itemWithId = {
        ...newItem,
        id: crypto.randomUUID()
      } as OrderItem;
      
      console.log("Item with ID to be added:", itemWithId);
      
      setItems(prevItems => [...prevItems, itemWithId]);
      toast.success("Item adicionado ao pedido");
    } catch (error) {
      console.error("Erro ao adicionar item ao pedido:", error);
      toast.error("Erro ao adicionar item ao pedido");
    }
  };

  const handleRemoveItem = (index: number) => {
    console.log(`OrderForm: Removing item at index ${index} from ${items.length} items`);
    // Create a new array without the item at the specified index
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    console.log(`Items after removal: ${updatedItems.length}`);
    setItems(updatedItems);
    toast.success("Item removido do pedido");
  };

  const findOrCreateCustomer = async (customerData: {
    name: string;
    phone: string;
    address: string;
  }) => {
    try {
      // Primeiro, tenta encontrar o cliente pelo nome e telefone
      const { data: existingCustomers, error: searchError } = await supabase
        .from('customers')
        .select('id, name, phone, address')
        .eq('name', customerData.name)
        .eq('phone', customerData.phone);

      if (searchError) {
        throw searchError;
      }

      // Se o cliente já existir, retorna o ID dele
      if (existingCustomers && existingCustomers.length > 0) {
        console.log("Cliente existente encontrado:", existingCustomers[0]);
        
        // Se o endereço foi alterado, atualiza o cliente
        if (existingCustomers[0].address !== customerData.address) {
          const { error: updateError } = await supabase
            .from('customers')
            .update({ address: customerData.address })
            .eq('id', existingCustomers[0].id);
            
          if (updateError) {
            console.warn("Erro ao atualizar endereço do cliente:", updateError);
          }
        }
        
        return existingCustomers[0].id;
      }

      // Se não existir, cria um novo cliente
      const { data: newCustomer, error: createError } = await supabase
        .from('customers')
        .insert({
          name: customerData.name,
          phone: customerData.phone,
          address: customerData.address
        })
        .select('id')
        .single();

      if (createError) {
        throw createError;
      }

      console.log("Novo cliente criado:", newCustomer);
      return newCustomer.id;
    } catch (error) {
      console.error("Erro ao encontrar/criar cliente:", error);
      throw new Error("Não foi possível processar os dados do cliente");
    }
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (items.length === 0) {
      form.setError("root", {
        message: "Adicione pelo menos um item ao pedido",
      });
      toast.error("Adicione pelo menos um item ao pedido");
      return;
    }

    setIsSubmitting(true);

    try {
      // Encontra ou cria o cliente
      const customerId = await findOrCreateCustomer({
        name: values.customer_name,
        phone: values.customer_phone,
        address: values.customer_address
      });

      const orderData: Omit<Order, "id"> = {
        customer_id: customerId,
        order_date: values.order_date,
        total,
      };

      let success;
      if (order?.id) {
        // Removendo propriedades que não devem ser enviadas para o backend
        const sanitizedItems = items.map(({ id, order_id, ...rest }) => rest);
        success = await updateOrder(order.id, orderData, sanitizedItems);
        if (success) toast.success("Pedido atualizado com sucesso");
      } else {
        const newOrder = await addOrder(orderData, items);
        success = !!newOrder;
        if (success) toast.success("Pedido criado com sucesso");
      }

      if (success) {
        if (onSubmitSuccess) {
          onSubmitSuccess();
        }
      }
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Erro ao salvar pedido: " + (error instanceof Error ? error.message : "Erro desconhecido"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <OrderHeader form={form} customers={customers} />

        <div className="space-y-4">
          <OrderItemSelector products={products} onAddItem={handleAddItem} />
          <OrderItemsList
            items={items}
            products={products}
            onRemoveItem={handleRemoveItem}
          />
        </div>

        <OrderFooter 
          total={total} 
          order={order} 
          isSubmitting={isSubmitting} 
        />
      </form>
    </Form>
  );
};

export default OrderForm;

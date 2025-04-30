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
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
};

const OrderForm: React.FC<OrderFormProps> = ({ order, onSubmitSuccess, setFormDirty, isProcessingAction }) => {
  const { customers, products, addOrder, updateOrder } = useData();
  const [items, setItems] = useState<OrderItem[]>([]);
  const [total, setTotal] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isManualClient, setIsManualClient] = useState(false);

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
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as OrderItem;
    setItems((prevItems) => [...prevItems, itemWithId]);
    toast.success("Item adicionado ao pedido");
    setFormDirty?.(true);
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    setItems(updatedItems);
    toast.success("Item removido da lista");
    setFormDirty?.(true);
  };

  const handleUpdateItem = (index: number, updatedFields: Partial<OrderItem>) => {
    setItems((prevItems) => {
      const updated = [...prevItems];
      const item = { ...updated[index], ...updatedFields };
      item.subtotal = Number(item.quantity) * Number(item.unit_price);
      updated[index] = item;
      return updated;
    });
  };

  const findOrCreateCustomer = async (customerData: { name: string; phone: string; address: string }) => {
    if (isManualClient) return null;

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
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (items.length === 0) {
      toast.error("Adicione pelo menos um item ao pedido");
      return;
    }

    setIsSubmitting(true);

    try {
      const customerId = await findOrCreateCustomer({
        name: values.customer_name,
        phone: values.customer_phone,
        address: values.customer_address,
      });

      const orderData: Omit<Order, "id"> = {
        customer_id: customerId ?? undefined,
        order_date: values.order_date,
        total,
        customer: isManualClient
          ? {
              name: values.customer_name,
              phone: values.customer_phone,
              address: values.customer_address,
            }
          : undefined,
        items: items, // adiciona os itens aqui
      };

      let success;
      if (order?.id) {
        const sanitizedItems = items.map(({ id, order_id, product, ...rest }) => rest);
        success = await updateOrder(order.id, orderData, sanitizedItems);
      } else {
        const newOrder = await addOrder(orderData, items);
        success = !!newOrder;
      }

      if (success) {
        toast.success(order?.id ? "Pedido atualizado com sucesso" : "Pedido criado com sucesso");
        setItems([]);
        setFormDirty?.(false);
        if (onSubmitSuccess) {
          onSubmitSuccess();
        }
      }
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Erro ao salvar pedido");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <OrderHeader
          form={form}
          customers={customers}
          onManualChange={(manual) => {
            setIsManualClient(manual);
            setFormDirty?.(true);
          }}
          onFieldChange={() => setFormDirty?.(true)}
        />
        <div className="space-y-4">
          <OrderItemSelector products={products} onAddItem={handleAddItem} />
          <OrderItemsList
            items={items}
            products={products}
            onRemoveItem={handleRemoveItem}
            onUpdateItem={handleUpdateItem}
          />
        </div>
        <OrderFooter total={total} order={order} isSubmitting={isSubmitting} />
      </form>
    </Form>
  );
};

export default OrderForm;

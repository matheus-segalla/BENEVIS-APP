
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Order, OrderItem } from "@/types/orders";
import OrderItemSelector from "./OrderItemSelector";
import OrderItemsList from "./OrderItemsList";
import OrderHeader from "./OrderHeader";
import OrderFooter from "./OrderFooter";
import { toast } from "sonner";

const formSchema = z.object({
  customer_id: z.string().min(1, "Selecione um cliente"),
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

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_id: order?.customer_id || "",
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
    setItems(items.filter((_, i) => i !== index));
    toast.success("Item removido do pedido");
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (items.length === 0) {
      form.setError("root", {
        message: "Adicione pelo menos um item ao pedido",
      });
      toast.error("Adicione pelo menos um item ao pedido");
      return;
    }

    const orderData: Omit<Order, "id"> = {
      customer_id: values.customer_id,
      order_date: values.order_date,
      total,
    };

    let success;
    if (order?.id) {
      success = await updateOrder(order.id, orderData, items);
    } else {
      const newOrder = await addOrder(orderData, items);
      success = !!newOrder;
    }

    if (success && onSubmitSuccess) {
      onSubmitSuccess();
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

        <OrderFooter total={total} order={order} />
      </form>
    </Form>
  );
};

export default OrderForm;

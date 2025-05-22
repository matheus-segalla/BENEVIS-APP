
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { normalizeOrderItem } from "@/utils/normalizeOrderItem";

export const useAddOrder = (loadOrders: () => Promise<Order[] | void>) => {
  const addOrder = async (
    order: Omit<Order, "id" | "items">,
    items: Omit<OrderItem, "id" | "order_id">[]
  ): Promise<Order | null> => {
    try {
      // Validate seller is selected
      if (!order.seller) {
        toast.error("Selecione um vendedor", {
          description: "É necessário selecionar um vendedor para criar o pedido"
        });
        return null;
      }

      const orderDate = order.order_date instanceof Date
        ? order.order_date.toISOString()
        : order.order_date;

      // Include seller in the insert payload
      const insertPayload = {
        customer_id: order.customer_id ?? null,
        order_date: orderDate,
        total: order.total,
        discount: order.discount ?? null,
        customer: order.customer ?? null,
        observation: order.observation ?? null,
        seller: order.seller, // Use selected seller
      };

      const { data, error } = await supabase
        .from("orders")
        .insert(insertPayload)
        .select()
        .single();

      if (error || !data) {
        console.error("Erro ao criar pedido:", error);
        toast.error("Erro ao criar pedido");
        return null;
      }

      const newOrder: Order = {
        id: data.id,
        customer_id: data.customer_id,
        order_date: new Date(data.order_date),
        total: data.total,
        discount: data.discount,
        observation: (data as any).observation,
        seller: data.seller,
        items: [],
      };

      const orderItems = items.map((item) => ({
        ...normalizeOrderItem(item),
        order_id: newOrder.id,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("Erro ao adicionar itens:", itemsError);
        toast.error("Erro ao adicionar itens ao pedido");
        return null;
      }

      toast.success("Pedido criado com sucesso");
      await loadOrders();
      return newOrder;
    } catch (err) {
      console.error("Erro inesperado ao criar pedido:", err);
      toast.error("Erro inesperado ao criar pedido");
      return null;
    }
  };

  return { addOrder };
};

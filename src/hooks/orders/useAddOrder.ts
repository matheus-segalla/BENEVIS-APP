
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
      const orderDate = order.order_date instanceof Date
        ? order.order_date.toISOString()
        : order.order_date;

      const insertPayload = {
        customer_id: order.customer_id ?? null,
        order_date: orderDate,
        total: order.total,
        customer: order.customer ?? null,
        seller: order.seller ?? null, // Include seller in payload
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

      // Create a properly typed newOrder object with the correct fields
      const newOrder: Order = {
        id: data.id,
        customer_id: data.customer_id,
        order_date: new Date(data.order_date),
        total: data.total,
        items: [],
        // Use type assertion to handle the seller field since TypeScript doesn't recognize it
        seller: data.seller || order.seller,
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

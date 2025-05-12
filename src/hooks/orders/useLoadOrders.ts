
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order } from "@/types/orders";

export const useLoadOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadOrders = async (): Promise<Order[] | void> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          id,
          customer_id,
          customer,
          order_date,
          total,
          created_at,
          observation,
          seller,
          is_receipt,
          items:order_items(
            id,
            product_id,
            quantity,
            unit_price,
            subtotal,
            observation
          ),
          customer_from_join:customers(id, name, phone, address)
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erro ao carregar pedidos:", error);
        toast.error("Erro ao carregar pedidos");
        return;
      }

      const parsedOrders: Order[] = (data || []).map((order: any) => {
        const customer = order.customer_from_join ?? order.customer ?? null;
        return {
          id: order.id,
          customer_id: order.customer_id,
          customer,
          order_date: new Date(order.order_date),
          total: order.total,
          observation: order.observation,
          seller: order.seller,
          isReceipt: order.is_receipt || false,
          items: order.items ?? [],
        };
      });

      setOrders(parsedOrders);
      console.log("Pedidos e recibos carregados com sucesso:", parsedOrders);
      return parsedOrders;
    } catch (error) {
      console.error("Erro inesperado ao carregar pedidos:", error);
      toast.error("Erro ao carregar pedidos");
    } finally {
      setIsLoading(false);
    }
  };

  return { orders, setOrders, loadOrders, isLoading };
};

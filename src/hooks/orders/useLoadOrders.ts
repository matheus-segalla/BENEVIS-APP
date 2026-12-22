
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order } from "@/types/orders";
import { isLocalTestSessionActive } from "@/utils/localTestAuth";

export const useLoadOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadOrders = async (): Promise<Order[]> => {
    if (isLocalTestSessionActive()) {
      setOrders([]);
      setIsLoading(false);
      return [];
    }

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
          discount,
          created_at,
          observation,
          seller,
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
        return [];
      }

      const parsedOrders: Order[] = (data || []).map((order) => {
        const manualCustomer =
          order.customer && typeof order.customer === "object" && !Array.isArray(order.customer)
            ? (order.customer as Order["customer"])
            : null;
        const customer = order.customer_from_join ?? manualCustomer ?? undefined;
        return {
          id: order.id,
          customer_id: order.customer_id,
          customer,
          order_date: new Date(order.order_date),
          total: order.total,
          discount: order.discount,
          observation: order.observation,
          seller: order.seller ?? null,
          items: order.items ?? [],
        };
      });

      setOrders(parsedOrders);
      console.log("Pedidos carregados com sucesso:", parsedOrders);
      return parsedOrders;
    } catch (error) {
      console.error("Erro inesperado ao carregar pedidos:", error);
      toast.error("Erro ao carregar pedidos");
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return { orders, setOrders, loadOrders, isLoading };
};

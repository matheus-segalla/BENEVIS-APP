
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { normalizeOrderItem } from "@/utils/normalizeOrderItem";
import { getErrorMessage } from "@/lib/errors";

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

      // Convert the order_date to an ISO string, preserving the day
      // Ensure we're using the full date with time to avoid timezone issues
      let orderDate: string;
      if (order.order_date instanceof Date) {
        // Format with explicit time to avoid timezone issues
        const year = order.order_date.getFullYear();
        const month = String(order.order_date.getMonth() + 1).padStart(2, '0');
        const day = String(order.order_date.getDate()).padStart(2, '0');
        
        // Use noon as the time to ensure we don't lose a day due to timezone
        orderDate = `${year}-${month}-${day}T12:00:00.000Z`;
      } else {
        // If it's already a string, ensure it has a time component
        orderDate = order.order_date;
      }

      console.log("Data do pedido (original):", order.order_date);
      console.log("Data do pedido (formatada):", orderDate);

      const normalizedItems = items.map((item) => normalizeOrderItem(item));

      const { data: orderId, error } = await supabase.rpc("create_order_with_items", {
        p_customer_id: order.customer_id ?? null,
        p_customer: order.customer ?? null,
        p_order_date: orderDate,
        p_total: order.total,
        p_discount: order.discount ?? null,
        p_observation: order.observation ?? null,
        p_seller: order.seller,
        p_items: normalizedItems,
      });

      if (error || !orderId) {
        console.error("Erro ao criar pedido:", error);
        toast.error("Erro ao criar pedido", {
          description: error ? error.message : "Falha ao processar a solicitação"
        });
        return null;
      }

      const newOrder: Order = {
        id: orderId,
        customer_id: order.customer_id ?? null,
        customer: order.customer,
        order_date: new Date(orderDate),
        total: order.total,
        discount: order.discount,
        observation: order.observation,
        seller: order.seller,
        items: [],
      };

      toast.success("Pedido criado com sucesso", {
        description: `Pedido #${newOrder.id.substring(0, 8)} foi criado`
      });
      await loadOrders();
      return newOrder;
    } catch (err: unknown) {
      console.error("Erro inesperado ao criar pedido:", err);
      toast.error("Erro inesperado ao criar pedido", {
        description: getErrorMessage(err, "Por favor, tente novamente")
      });
      return null;
    }
  };

  return { addOrder };
};

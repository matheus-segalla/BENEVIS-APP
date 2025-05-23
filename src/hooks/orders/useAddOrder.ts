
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

      console.log("Payload para inserção:", insertPayload);

      const { data, error } = await supabase
        .from("orders")
        .insert(insertPayload)
        .select()
        .single();

      if (error || !data) {
        console.error("Erro ao criar pedido:", error);
        toast.error("Erro ao criar pedido", {
          description: error ? error.message : "Falha ao processar a solicitação"
        });
        return null;
      }

      console.log("Pedido criado com sucesso:", data);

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

      console.log("Adicionando itens ao pedido:", orderItems);

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("Erro ao adicionar itens:", itemsError);
        toast.error("Erro ao adicionar itens ao pedido", {
          description: itemsError.message
        });
        return null;
      }

      toast.success("Pedido criado com sucesso", {
        description: `Pedido #${newOrder.id.substring(0, 8)} foi criado`
      });
      await loadOrders();
      return newOrder;
    } catch (err: any) {
      console.error("Erro inesperado ao criar pedido:", err);
      toast.error("Erro inesperado ao criar pedido", {
        description: err.message || "Por favor, tente novamente"
      });
      return null;
    }
  };

  return { addOrder };
};

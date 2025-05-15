
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { normalizeOrderItem } from "@/utils/normalizeOrderItem";

export const useUpdateOrder = (loadOrders: () => Promise<Order[] | void>) => {
  const updateOrder = async (
    orderId: string,
    orderData: Partial<Order>,
    items: Omit<OrderItem, "id" | "order_id">[]
  ): Promise<boolean> => {
    try {
      const orderDateFormatted =
        orderData.order_date instanceof Date
          ? orderData.order_date.toISOString()
          : orderData.order_date;

      const updatePayload = {
        customer_id: orderData.customer_id ?? null,
        order_date: orderDateFormatted,
        total: orderData.total ?? 0,
        discount: orderData.discount ?? null,
        customer: orderData.customer ?? null,
        observation: orderData.observation ?? null,
      };

      console.log("Atualizando pedido:", orderId, updatePayload);
      console.log("Itens a atualizar:", items);

      const { error: updateError } = await supabase
        .from("orders")
        .update(updatePayload)
        .eq("id", orderId);

      if (updateError) {
        console.error("Erro ao atualizar pedido:", updateError);
        toast.error("Erro ao atualizar pedido");
        return false;
      }

      // Delete existing items before inserting new ones
      const { error: deleteItemsError } = await supabase
        .from("order_items")
        .delete()
        .eq("order_id", orderId);

      if (deleteItemsError) {
        console.error("Erro ao deletar itens antigos:", deleteItemsError);
        toast.error("Erro ao substituir os itens do pedido");
        return false;
      }

      // Only proceed with inserting items if there are items to insert
      if (items && items.length > 0) {
        const newItems = items.map((item) => ({
          ...normalizeOrderItem(item),
          order_id: orderId,
          observation: item.observation
        }));

        console.log("Inserindo novos itens com observações:", newItems);

        const { error: insertItemsError } = await supabase
          .from("order_items")
          .insert(newItems);

        if (insertItemsError) {
          console.error("Erro ao inserir novos itens:", insertItemsError);
          toast.error("Erro ao adicionar os novos itens do pedido");
          return false;
        }
      }

      toast.success("Pedido atualizado com sucesso");
      await loadOrders();
      return true;
    } catch (error) {
      console.error("Erro inesperado ao atualizar pedido:", error);
      toast.error("Erro inesperado ao atualizar pedido");
      return false;
    }
  };

  return { updateOrder };
};

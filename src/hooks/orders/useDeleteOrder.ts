
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order } from "@/types/orders";

export const useDeleteOrder = (
  orders: Order[],
  setOrders: (orders: Order[]) => void
) => {
  const deleteOrder = async (orderId: string): Promise<boolean> => {
    try {
      const { error: itemsError } = await supabase
        .from("order_items")
        .delete()
        .eq("order_id", orderId);

      if (itemsError) {
        console.error(itemsError);
        toast.error("Erro ao excluir itens do pedido");
        return false;
      }

      const { error: orderError } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderId);

      if (orderError) {
        console.error(orderError);
        toast.error("Erro ao excluir o pedido");
        return false;
      }

      setOrders(orders.filter((order) => order.id !== orderId));
      toast.success("Pedido deletado com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro inesperado ao excluir pedido:", error);
      toast.error("Erro inesperado ao excluir pedido");
      return false;
    }
  };

  return { deleteOrder };
};

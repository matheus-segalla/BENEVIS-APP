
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
      const { error: orderError } = await supabase.rpc("delete_order_atomic", {
        p_order_id: orderId,
      });

      if (orderError) {
        console.error(orderError);
        toast.error("Erro ao excluir o pedido", {
          description: orderError.message,
        });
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

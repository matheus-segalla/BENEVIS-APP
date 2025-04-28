import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { normalizeOrder } from "@/utils/normalizeOrder";
import { normalizeOrderItem } from "@/utils/normalizeOrderItem";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  const loadOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        customer:customers(id, name, phone, address),
        items:order_items(*)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(error);
      toast.error("Erro ao carregar pedidos");
      return;
    }

    if (!data) {
      setOrders([]);
      return;
    }

    const parsedOrders = (data.map(normalizeOrder)) as Order[];
    setOrders(parsedOrders);
  };

  const addOrder = async (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => {
    const toastId = toast.loading("Salvando pedido...");

    try {
      const orderDate = order.order_date instanceof Date
        ? order.order_date.toISOString()
        : order.order_date;

      const { data, error } = await supabase
        .from('orders')
        .insert({
          customer_id: order.customer_id,
          order_date: orderDate,
          total: order.total,
        })
        .select()
        .single();

      if (error || !data) {
        console.error(error);
        toast.error("Erro ao criar pedido", { id: toastId });
        return null;
      }

      const orderItems = items.map(normalizeOrderItem).map(item => ({
        ...item,
        order_id: data.id,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error(itemsError);
        toast.error("Erro ao adicionar itens ao pedido", { id: toastId });
        return null;
      }

      toast.success("Pedido criado com sucesso", { id: toastId });
      loadOrders();
      return normalizeOrder(data);
    } catch (error) {
      console.error(error);
      toast.error("Erro inesperado ao criar pedido", { id: toastId });
      return null;
    }
  };

  const updateOrder = async (orderId: string, orderData: Partial<Order>, items: Omit<OrderItem, "id" | "order_id">[]) => {
    const toastId = toast.loading("Atualizando pedido...");

    try {
      const orderDateFormatted = orderData.order_date instanceof Date
        ? orderData.order_date.toISOString()
        : orderData.order_date;

      await supabase
        .from('orders')
        .update({
          customer_id: orderData.customer_id,
          order_date: orderDateFormatted,
          total: orderData.total,
        })
        .eq('id', orderId);

      await supabase
        .from('order_items')
        .delete()
        .eq('order_id', orderId);

      const newItems = items.map(normalizeOrderItem).map(item => ({
        ...item,
        order_id: orderId,
      }));

      await supabase
        .from('order_items')
        .insert(newItems);

      toast.success("Pedido atualizado com sucesso", { id: toastId });
      loadOrders();
      return true;
    } catch (error) {
      console.error("Erro ao atualizar pedido:", error);
      toast.error("Erro ao atualizar pedido", { id: toastId });
      return false;
    }
  };

  const deleteOrder = async (orderId: string): Promise<boolean> => {
    try {
      // Primeiro exclui os itens do pedido
      const { error: itemsError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', orderId);
  
      if (itemsError) {
        console.error(itemsError);
        toast.error("Erro ao excluir itens do pedido");
        return false;
      }
  
      // Depois exclui o pedido
      const { error: orderError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId);
  
      if (orderError) {
        console.error(orderError);
        toast.error("Erro ao excluir o pedido");
        return false;
      }
  
      // Remove da lista local (opcional)
      setOrders((prev) => prev.filter(order => order.id !== orderId));
  
      toast.success("Pedido deletado com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro inesperado ao excluir pedido:", error);
      toast.error("Erro inesperado ao excluir pedido");
      return false;
    }
  };
  

  return { orders, loadOrders, addOrder, updateOrder, deleteOrder };
};

import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { normalizeOrder } from "@/utils/normalizeOrder";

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
        toast.error("Erro ao criar pedido");
        return null;
      }

      const orderItems = items.map(item => ({ ...item, order_id: data.id }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error(itemsError);
        toast.error("Erro ao adicionar itens ao pedido");
        return null;
      }

      toast.success("Pedido criado com sucesso");
      loadOrders();
      return normalizeOrder(data); // já normaliza ao retornar
    } catch (error) {
      console.error(error);
      toast.error("Erro inesperado ao criar pedido");
      return null;
    }
  };

  const updateOrder = async (orderId: string, orderData: Partial<Order>, items: Omit<OrderItem, "id" | "order_id">[]) => {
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

      const newItems = items.map(item => ({
        ...item,
        order_id: orderId,
      }));

      await supabase
        .from('order_items')
        .insert(newItems);

      toast.success("Pedido atualizado com sucesso");
      loadOrders();
      return true;
    } catch (error) {
      console.error("Erro ao atualizar pedido:", error);
      toast.error("Erro ao atualizar pedido");
      return false;
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      const { error: itemsError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', orderId);

      if (itemsError) {
        console.error(itemsError);
        toast.error("Erro ao excluir itens do pedido");
        return;
      }

      const { error: orderError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId);

      if (orderError) {
        console.error(orderError);
        toast.error("Erro ao excluir o pedido");
        return;
      }

      setOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));

      toast.success("Pedido deletado com sucesso");
    } catch (error) {
      console.error("Erro ao excluir pedido:", error);
      toast.error("Erro inesperado ao excluir pedido");
    }
  };

  return { orders, loadOrders, addOrder, updateOrder, deleteOrder };
};

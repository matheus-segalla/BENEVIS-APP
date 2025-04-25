
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { useAuth } from "@/hooks/useAuth";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const { user } = useAuth();

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          customer:customers(*),
          items:order_items(
            *,
            product:products(*)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        toast.error("Erro ao carregar pedidos");
        console.error(error);
        return;
      }

      const formattedOrders = data?.map(order => ({
        ...order,
        order_date: order.order_date
      })) || [];

      setOrders(formattedOrders as Order[]);
    } catch (error) {
      console.error("Erro ao carregar pedidos:", error);
      toast.error("Erro ao carregar pedidos");
    }
  };

  const addOrder = async (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]): Promise<Order | null> => {
    try {
      const orderDate = order.order_date instanceof Date ? 
        order.order_date.toISOString() : 
        order.order_date;

      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({ 
          customer_id: order.customer_id,
          order_date: orderDate,
          total: order.total
        })
        .select()
        .single();

      if (orderError) {
        toast.error("Erro ao criar pedido");
        console.error(orderError);
        return null;
      }

      const orderItems = items.map(item => ({
        ...item,
        order_id: orderData.id
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        toast.error("Erro ao adicionar itens ao pedido");
        console.error(itemsError);
        return null;
      }

      toast.success("Pedido criado com sucesso!");
      loadOrders();
      return orderData as Order;
    } catch (error) {
      console.error("Erro ao criar pedido:", error);
      toast.error("Erro ao criar pedido");
      return null;
    }
  };

  const updateOrder = async (
    orderId: string,
    orderData: Partial<Order>,
    items: Omit<OrderItem, "id" | "order_id">[]
  ): Promise<boolean> => {
    try {
      const orderDate = orderData.order_date instanceof Date ? 
        orderData.order_date.toISOString() : 
        orderData.order_date;

      const { error: orderError } = await supabase
        .from('orders')
        .update({ 
          total: orderData.total,
          order_date: orderDate,
          customer_id: orderData.customer_id
        })
        .eq('id', orderId);

      if (orderError) {
        toast.error("Erro ao atualizar pedido");
        console.error(orderError);
        return false;
      }

      // First delete existing items
      const { error: deleteError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', orderId);

      if (deleteError) {
        toast.error("Erro ao remover itens antigos do pedido");
        console.error(deleteError);
        return false;
      }

      // Then add new items without trying to include product information
      const newItems = items.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
        order_id: orderId
      }));

      const { error: insertError } = await supabase
        .from('order_items')
        .insert(newItems);

      if (insertError) {
        toast.error("Erro ao adicionar novos itens ao pedido");
        console.error(insertError);
        return false;
      }

      toast.success("Pedido atualizado com sucesso!");
      loadOrders();
      return true;
    } catch (error) {
      console.error("Erro inesperado ao atualizar pedido:", error);
      toast.error("Erro ao atualizar pedido");
      return false;
    }
  };

  const deleteOrder = async (id: string): Promise<boolean> => {
    try {
      const { error: itemsError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', id);

      if (itemsError) {
        console.error("Erro ao excluir itens do pedido:", itemsError);
        toast.error("Erro ao excluir itens do pedido");
        return false;
      }

      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', id);

      if (error) {
        console.error("Erro ao excluir pedido:", error);
        toast.error("Erro ao excluir pedido");
        return false;
      }

      setOrders(prev => prev.filter(o => o.id !== id));
      toast.success("Pedido excluído com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro ao excluir pedido:", error);
      toast.error("Erro ao excluir pedido");
      return false;
    }
  };

  return {
    orders,
    loadOrders,
    addOrder,
    updateOrder,
    deleteOrder
  };
};

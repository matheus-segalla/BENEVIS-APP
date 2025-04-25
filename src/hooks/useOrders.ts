
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import type { Order, OrderItem } from "@/types/models";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          customers (
            name,
            address,
            phone
          ),
          order_items (
            id,
            product_id,
            quantity,
            unit_price,
            products (
              name,
              unit
            )
          )
        `)
        .order('date', { ascending: false });

      if (error) throw error;

      const formattedOrders = data.map(order => ({
        id: order.id,
        date: new Date(order.date),
        customerId: order.customer_id,
        customerName: order.customers?.name || 'Cliente Avulso',
        customerAddress: order.customers?.address,
        customerPhone: order.customers?.phone,
        items: order.order_items.map(item => ({
          id: item.id,
          productId: item.product_id,
          productName: item.products.name,
          unit: item.products.unit,
          quantity: item.quantity,
          unitPrice: item.unit_price
        })),
        total: order.total
      }));

      setOrders(formattedOrders);
      return formattedOrders;
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Erro ao carregar pedidos');
      return [];
    }
  };

  const addOrder = async (order: Omit<Order, "id">): Promise<Order | null> => {
    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          customer_id: order.customerId,
          total: order.total,
          date: order.date.toISOString(),
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItemsToInsert = order.items.map(item => ({
        order_id: orderData.id,
        product_id: item.productId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert);

      if (itemsError) throw itemsError;

      await fetchOrders();
      toast.success('Pedido criado com sucesso');
      
      return {
        id: orderData.id,
        date: order.date,
        customerId: order.customerId,
        customerName: order.customerName,
        customerAddress: order.customerAddress,
        customerPhone: order.customerPhone,
        items: order.items.map(item => ({
          ...item,
          id: `temp-${Date.now()}-${item.productId}`
        })),
        total: order.total
      };
    } catch (error) {
      console.error('Error adding order:', error);
      toast.error('Erro ao criar pedido');
      return null;
    }
  };

  const updateOrder = async (order: Order): Promise<Order | null> => {
    try {
      const { error: orderError } = await supabase
        .from('orders')
        .update({
          customer_id: order.customerId,
          total: order.total,
          date: order.date.toISOString(),
        })
        .eq('id', order.id);

      if (orderError) throw orderError;

      const { error: deleteError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', order.id);

      if (deleteError) throw deleteError;

      const orderItemsToInsert = order.items.map(item => ({
        order_id: order.id,
        product_id: item.productId,
        quantity: item.quantity,
        unit_price: item.unitPrice,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsToInsert);

      if (itemsError) throw itemsError;

      await fetchOrders();
      toast.success('Pedido atualizado com sucesso');
      return order;
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Erro ao atualizar pedido');
      return null;
    }
  };

  const deleteOrder = async (orderId: string): Promise<boolean> => {
    try {
      // First delete all order items
      const { error: itemsError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', orderId);

      if (itemsError) throw itemsError;

      // Then delete the order
      const { error: orderError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId);

      if (orderError) throw orderError;

      // No need to call fetchOrders here as the subscription will handle it
      toast.success('Pedido excluído com sucesso');
      return true;
    } catch (error) {
      console.error('Error deleting order:', error);
      toast.error('Erro ao excluir pedido');
      return false;
    }
  };

  const subscribeToOrders = () => {
    const channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders'
        },
        () => {
          fetchOrders(); // Refresh orders when any change occurs
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  return {
    orders,
    fetchOrders,
    addOrder,
    updateOrder,
    deleteOrder,
    subscribeToOrders
  };
};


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

      // Instead of manually updating state, fetch orders to get real-time data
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
          id: `temp-${Date.now()}-${item.productId}` // Temporary ID until we refetch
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
      // Update order table
      const { error: orderError } = await supabase
        .from('orders')
        .update({
          customer_id: order.customerId,
          total: order.total,
        })
        .eq('id', order.id);

      if (orderError) throw orderError;

      // Delete existing order items
      const { error: deleteError } = await supabase
        .from('order_items')
        .delete()
        .eq('order_id', order.id);

      if (deleteError) throw deleteError;

      // Insert new order items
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

      // Immediately fetch updated data to refresh the UI
      await fetchOrders();

      toast.success('Pedido atualizado com sucesso');
      return order;
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Erro ao atualizar pedido');
      return null;
    }
  };

  // Subscribe to real-time changes
  const subscribeToOrders = () => {
    const channel = supabase
      .channel('orders-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders'
        },
        () => {
          // Refresh orders when any change occurs
          fetchOrders();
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
    subscribeToOrders
  };
};

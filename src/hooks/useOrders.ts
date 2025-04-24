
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
            name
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

      // Fetch the created order with its items to return a complete order object
      const newOrder: Order = {
        id: orderData.id,
        date: order.date,
        customerId: order.customerId,
        customerName: order.customerName,
        items: order.items.map(item => ({
          ...item,
          id: `temp-${Date.now()}-${item.productId}` // Temporary ID until we refetch
        })),
        total: order.total
      };

      // Update the orders state
      setOrders(prevOrders => [newOrder, ...prevOrders]);
      
      return newOrder;
    } catch (error) {
      console.error('Error adding order:', error);
      toast.error('Erro ao criar pedido');
      return null;
    }
  };

  return {
    orders,
    fetchOrders,
    addOrder
  };
};

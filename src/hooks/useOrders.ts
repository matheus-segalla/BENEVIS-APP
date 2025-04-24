
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import type { Order } from "@/types/models";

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

  return {
    orders,
    fetchOrders
  };
};

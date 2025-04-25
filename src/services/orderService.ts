
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import type { Order } from "@/types/models";

export const fetchOrders = async () => {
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

    return data.map(order => ({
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
  } catch (error) {
    console.error('Error fetching orders:', error);
    toast.error('Erro ao carregar pedidos');
    return [];
  }
};

export const addOrder = async (order: Omit<Order, "id">): Promise<Order | null> => {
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

export const updateOrder = async (order: Order): Promise<Order | null> => {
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

    toast.success('Pedido atualizado com sucesso');
    return order;
  } catch (error) {
    console.error('Error updating order:', error);
    toast.error('Erro ao atualizar pedido');
    return null;
  }
};

export const deleteOrder = async (orderId: string): Promise<boolean> => {
  try {
    console.log("Beginning deletion process for order ID:", orderId);
    
    // First, delete all related order items
    const { error: itemsError } = await supabase
      .from('order_items')
      .delete()
      .eq('order_id', orderId);

    if (itemsError) {
      console.error('Error deleting order items:', itemsError);
      throw itemsError;
    }
    
    console.log("Successfully deleted order items, now deleting order");

    // Then delete the order itself
    const { error: orderError } = await supabase
      .from('orders')
      .delete()
      .eq('id', orderId);

    if (orderError) {
      console.error('Error deleting order:', orderError);
      throw orderError;
    }

    console.log("Successfully deleted order with ID:", orderId);
    toast.success('Pedido excluído com sucesso');
    return true;
  } catch (error) {
    console.error('Error in delete operation:', error);
    toast.error('Erro ao excluir pedido');
    return false;
  }
};

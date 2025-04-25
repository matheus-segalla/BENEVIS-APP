
import { useState } from "react";
import type { Order } from "@/types/models";
import { 
  fetchOrders as fetchOrdersService,
  addOrder as addOrderService,
  updateOrder as updateOrderService,
  deleteOrder as deleteOrderService
} from "@/services/orderService";
import { subscribeToOrders as subscribeToOrdersService } from "@/services/orderSubscription";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const queryClient = useQueryClient();

  const fetchOrders = async () => {
    const data = await fetchOrdersService();
    setOrders(data);
    return data;
  };

  const addOrder = async (order: Omit<Order, "id">): Promise<Order | null> => {
    const newOrder = await addOrderService(order);
    if (newOrder) {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      return newOrder;
    }
    return null;
  };

  const updateOrder = async (order: Order): Promise<Order | null> => {
    const updatedOrder = await updateOrderService(order);
    if (updatedOrder) {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      return updatedOrder;
    }
    return null;
  };

  const deleteOrder = async (id: string): Promise<boolean> => {
    console.log("Deleting order with ID:", id);
    const success = await deleteOrderService(id);
    console.log("Delete success:", success);
    if (success) {
      // Update the local state after successful deletion
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      return true;
    }
    return false;
  };

  const subscribeToOrders = subscribeToOrdersService;

  const { data: ordersData } = useQuery({
    queryKey: ['orders'],
    queryFn: fetchOrders
  });

  return {
    orders: ordersData || [],
    fetchOrders,
    addOrder,
    updateOrder,
    deleteOrder,
    subscribeToOrders
  };
};

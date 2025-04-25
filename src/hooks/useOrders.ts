
import { useState } from "react";
import type { Order } from "@/types/models";
import { 
  fetchOrders as fetchOrdersService,
  addOrder as addOrderService,
  updateOrder as updateOrderService,
  deleteOrder as deleteOrderService
} from "@/services/orderService";
import { subscribeToOrders as subscribeToOrdersService } from "@/services/orderSubscription";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  const fetchOrders = async () => {
    const data = await fetchOrdersService();
    setOrders(data);
    return data;
  };

  const addOrder = async (order: Omit<Order, "id">): Promise<Order | null> => {
    const newOrder = await addOrderService(order);
    if (newOrder) {
      await fetchOrders();
      return newOrder;
    }
    return null;
  };

  const updateOrder = async (order: Order): Promise<Order | null> => {
    const updatedOrder = await updateOrderService(order);
    if (updatedOrder) {
      await fetchOrders();
      return updatedOrder;
    }
    return null;
  };

  const deleteOrder = async (id: string): Promise<boolean> => {
    const success = await deleteOrderService(id);
    if (success) {
      await fetchOrders();
      return true;
    }
    return false;
  };

  const subscribeToOrders = subscribeToOrdersService;

  return {
    orders,
    fetchOrders,
    addOrder,
    updateOrder,
    deleteOrder,
    subscribeToOrders
  };
};

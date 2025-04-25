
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

  return {
    orders,
    fetchOrders: fetchOrdersService,
    addOrder: addOrderService,
    updateOrder: updateOrderService,
    deleteOrder: deleteOrderService,
    subscribeToOrders: subscribeToOrdersService
  };
};

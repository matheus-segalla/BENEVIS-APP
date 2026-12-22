
import { useLoadOrders } from './orders/useLoadOrders';
import { useAddOrder } from './orders/useAddOrder';
import { useUpdateOrder } from './orders/useUpdateOrder';
import { useDeleteOrder } from './orders/useDeleteOrder';
import type { Order } from '@/types/orders';

export const useOrders = () => {
  const { orders, setOrders, loadOrders, isLoading } = useLoadOrders();
  const { addOrder } = useAddOrder(loadOrders);
  const { updateOrder } = useUpdateOrder(loadOrders);
  const { deleteOrder } = useDeleteOrder(orders, setOrders);

  // Function to filter orders by period
  const filterOrdersByPeriod = (startDate: Date, endDate: Date): Order[] => {
    return orders.filter(order => {
      const orderDate = new Date(order.order_date);
      return orderDate >= startDate && orderDate <= endDate;
    });
  };

  return { 
    orders, 
    loadOrders,
    isLoading, 
    addOrder, 
    updateOrder, 
    deleteOrder,
    filterOrdersByPeriod
  };
};

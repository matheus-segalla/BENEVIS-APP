
import { useLoadOrders } from './orders/useLoadOrders';
import { useAddOrder } from './orders/useAddOrder';
import { useUpdateOrder } from './orders/useUpdateOrder';
import { useDeleteOrder } from './orders/useDeleteOrder';
import { useMemo } from 'react';
import { isSameDay, subDays, isAfter } from 'date-fns';
import type { Order } from '@/types/orders';

export const useOrders = () => {
  const { orders, setOrders, loadOrders, isLoading } = useLoadOrders();
  const { addOrder } = useAddOrder(loadOrders);
  const { updateOrder } = useUpdateOrder(loadOrders);
  const { deleteOrder } = useDeleteOrder(orders, setOrders);

  // Memoize filtered order lists to prevent recalculations on each render
  const todayOrders = useMemo(() => {
    const now = new Date();
    return orders.filter(order => {
      const orderDate = new Date(order.order_date);
      return isSameDay(orderDate, now);
    });
  }, [orders]);
  
  const recentOrders = useMemo(() => {
    const now = new Date();
    const threeDaysAgo = subDays(now, 3);
    return orders.filter(order => {
      const orderDate = new Date(order.order_date);
      return isAfter(orderDate, threeDaysAgo) && !isSameDay(orderDate, now);
    });
  }, [orders]);

  // Função para filtrar pedidos por período
  const filterOrdersByPeriod = (period: 'today' | 'recent' | 'all'): Order[] => {
    switch (period) {
      case 'today':
        return todayOrders;
      case 'recent':
        return recentOrders;
      case 'all':
      default:
        return orders;
    }
  };

  return { 
    orders, 
    loadOrders,
    isLoading, 
    addOrder, 
    updateOrder, 
    deleteOrder,
    filterOrdersByPeriod,
    // Expose the pre-calculated lists for direct access
    todayOrders,
    recentOrders
  };
};

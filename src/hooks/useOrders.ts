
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

  // Function to filter orders by period
  const filterOrdersByPeriod = (startDate: Date, endDate: Date): Order[] => {
    return orders.filter(order => {
      const orderDate = new Date(order.order_date);
      return orderDate >= startDate && orderDate <= endDate;
    });
  };

  // Legacy function for period filtering by predefined periods
  const filterOrdersByPeriod_legacy = (period: 'today' | 'recent' | 'all') => {
    const now = new Date();
    const threeDaysAgo = subDays(now, 3);
    
    switch (period) {
      case 'today':
        return orders.filter(order => {
          const orderDate = new Date(order.order_date);
          return isSameDay(orderDate, now);
        });
      case 'recent':
        return orders.filter(order => {
          const orderDate = new Date(order.order_date);
          return isAfter(orderDate, threeDaysAgo) && !isSameDay(orderDate, now);
        });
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
    filterOrdersByPeriod
  };
};

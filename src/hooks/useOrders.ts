
import { useLoadOrders } from './orders/useLoadOrders';
import { useAddOrder } from './orders/useAddOrder';
import { useUpdateOrder } from './orders/useUpdateOrder';
import { useDeleteOrder } from './orders/useDeleteOrder';

export const useOrders = () => {
  const { orders, setOrders, loadOrders } = useLoadOrders();
  const { addOrder } = useAddOrder(loadOrders);
  const { updateOrder } = useUpdateOrder(loadOrders);
  const { deleteOrder } = useDeleteOrder(orders, setOrders);

  return { orders, loadOrders, addOrder, updateOrder, deleteOrder };
};

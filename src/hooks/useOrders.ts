
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { generateId } from "@/utils/dataUtils";
import type { Order } from "@/types/models";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  const addOrder = (orderData: Omit<Order, "id">) => {
    const order = { ...orderData, id: generateId() };
    setOrders([...orders, order]);
    toast.success("Pedido criado com sucesso!");
    return order;
  };

  return {
    orders,
    addOrder,
  };
};

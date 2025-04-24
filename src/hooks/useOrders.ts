
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { generateId } from "@/utils/dataUtils";
import type { Order } from "@/types/models";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  const addOrder = async (order: Omit<Order, "id">): Promise<Order | null> => {
    try {
      const newOrder = { ...order, id: generateId() };
      setOrders([...orders, newOrder]);
      toast.success("Pedido criado com sucesso!");
      return newOrder;
    } catch (error) {
      console.error("Error adding order:", error);
      toast.error("Erro ao criar pedido");
      return null;
    }
  };

  return {
    orders,
    addOrder
  };
};

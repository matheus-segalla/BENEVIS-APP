import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { normalizeOrderItem } from "@/utils/normalizeOrderItem";

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  const loadOrders = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id,
        customer_id,
        customer,
        order_date,
        total,
        created_at,
        items:order_items(*),
        customer_from_join:customers(id, name, phone, address)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao carregar pedidos:", error);
      toast.error("Erro ao carregar pedidos");
      return;
    }

    const parsedOrders: Order[] = (data || []).map((order: any) => {
      const customer = order.customer_from_join ?? order.customer ?? null;
      return {
        id: order.id,
        customer_id: order.customer_id,
        customer,
        order_date: new Date(order.order_date),
        total: order.total,
        items: order.items ?? [],
      };
    });

    setOrders(parsedOrders);
  };

  const addOrder = async (
    order: Omit<Order, "id" | "items">,
    items: Omit<OrderItem, "id" | "order_id">[]
  ): Promise<Order | null> => {
    try {
      const orderDate = order.order_date instanceof Date
        ? order.order_date.toISOString()
        : order.order_date;

      const insertPayload = {
        customer_id: order.customer_id ?? null,
        order_date: orderDate,
        total: order.total,
        customer: order.customer ?? null,
      };

      const { data, error } = await supabase
        .from("orders")
        .insert(insertPayload)
        .select()
        .single();

      if (error || !data) {
        console.error("Erro ao criar pedido:", error);
        toast.error("Erro ao criar pedido");
        return null;
      }

      const newOrder: Order = {
        id: data.id,
        customer_id: data.customer_id,
        customer: data.customer,
        order_date: new Date(data.order_date),
        total: data.total,
        items: [],
      };

      const orderItems = items.map((item) => ({
        ...normalizeOrderItem(item),
        order_id: newOrder.id,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) {
        console.error("Erro ao adicionar itens:", itemsError);
        toast.error("Erro ao adicionar itens ao pedido");
        return null;
      }

      toast.success("Pedido criado com sucesso");
      await loadOrders();
      return newOrder;
    } catch (err) {
      console.error("Erro inesperado ao criar pedido:", err);
      toast.error("Erro inesperado ao criar pedido");
      return null;
    }
  };

  const updateOrder = async (
    orderId: string,
    orderData: Partial<Order>,
    items: Omit<OrderItem, "id" | "order_id">[]
  ): Promise<boolean> => {
    try {
      const orderDateFormatted =
        orderData.order_date instanceof Date
          ? orderData.order_date.toISOString()
          : orderData.order_date;

      const updatePayload = {
        customer_id: orderData.customer_id ?? null,
        order_date: orderDateFormatted,
        total: orderData.total ?? 0,
        customer: orderData.customer ?? null,
      };

      const { error: updateError } = await supabase
        .from("orders")
        .update(updatePayload)
        .eq("id", orderId);

      if (updateError) {
        console.error("Erro ao atualizar pedido:", updateError);
        toast.error("Erro ao atualizar pedido");
        return false;
      }

      const { error: deleteItemsError } = await supabase
        .from("order_items")
        .delete()
        .eq("order_id", orderId);

      if (deleteItemsError) {
        console.error("Erro ao deletar itens antigos:", deleteItemsError);
        toast.error("Erro ao substituir os itens do pedido");
        return false;
      }

      const newItems = items.map((item) => ({
        ...normalizeOrderItem(item),
        order_id: orderId,
      }));

      const { error: insertItemsError } = await supabase
        .from("order_items")
        .insert(newItems);

      if (insertItemsError) {
        console.error("Erro ao inserir novos itens:", insertItemsError);
        toast.error("Erro ao adicionar os novos itens do pedido");
        return false;
      }

      toast.success("Pedido atualizado com sucesso");
      await loadOrders();
      return true;
    } catch (error) {
      console.error("Erro inesperado ao atualizar pedido:", error);
      toast.error("Erro inesperado ao atualizar pedido");
      return false;
    }
  };

  const deleteOrder = async (orderId: string): Promise<boolean> => {
    try {
      const { error: itemsError } = await supabase
        .from("order_items")
        .delete()
        .eq("order_id", orderId);

      if (itemsError) {
        console.error(itemsError);
        toast.error("Erro ao excluir itens do pedido");
        return false;
      }

      const { error: orderError } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderId);

      if (orderError) {
        console.error(orderError);
        toast.error("Erro ao excluir o pedido");
        return false;
      }

      setOrders((prev) => prev.filter((order) => order.id !== orderId));
      toast.success("Pedido deletado com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro inesperado ao excluir pedido:", error);
      toast.error("Erro inesperado ao excluir pedido");
      return false;
    }
  };

  return { orders, loadOrders, addOrder, updateOrder, deleteOrder };
};

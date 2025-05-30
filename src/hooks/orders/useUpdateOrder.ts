import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { normalizeOrderItem } from "@/utils/normalizeOrderItem";
import { validateOrderItems, removeDuplicateItems } from "@/utils/orderItemsValidation";
import { showSellerValidationToast } from "@/utils/sellerNotification";
import { useIsNativeApp } from "@/hooks/useIsNativeApp";

export const useUpdateOrder = (loadOrders: () => Promise<Order[] | void>) => {
  const isNativeApp = useIsNativeApp();
  
  const updateOrder = async (
    orderId: string,
    orderData: Partial<Order>,
    items: OrderItem[]
  ): Promise<boolean> => {
    try {
      // Validate seller is selected
      if (!orderData.seller) {
        showSellerValidationToast(isNativeApp, "É necessário selecionar um vendedor para atualizar o pedido");
        return false;
      }

      // Clean and validate items before processing
      const cleanedItems = removeDuplicateItems(items);
      
      if (cleanedItems.length !== items.length) {
        console.warn(`useUpdateOrder: Removed ${items.length - cleanedItems.length} duplicate items`);
        toast.warning(`${items.length - cleanedItems.length} itens duplicados foram removidos automaticamente`);
      }

      const validation = validateOrderItems(cleanedItems);
      if (!validation.isValid) {
        console.error("useUpdateOrder: Validation failed:", validation.errors);
        toast.error("Erro de validação nos itens do pedido", {
          description: validation.errors.join(", ")
        });
        return false;
      }

      const orderDateFormatted =
        orderData.order_date instanceof Date
          ? orderData.order_date.toISOString()
          : orderData.order_date;

      const updatePayload = {
        customer_id: orderData.customer_id ?? null,
        order_date: orderDateFormatted,
        total: orderData.total ?? 0,
        discount: orderData.discount ?? null,
        customer: orderData.customer ?? null,
        observation: orderData.observation ?? null,
        seller: orderData.seller,
      };

      console.log("useUpdateOrder: Atualizando pedido:", orderId, updatePayload);
      console.log("useUpdateOrder: Itens limpos a atualizar:", cleanedItems);

      // Update the order details
      const { error: updateError } = await supabase
        .from("orders")
        .update(updatePayload)
        .eq("id", orderId);

      if (updateError) {
        console.error("useUpdateOrder: Erro ao atualizar pedido:", updateError);
        toast.error("Erro ao atualizar pedido");
        return false;
      }

      console.log("useUpdateOrder: Pedido atualizado com sucesso, deletando itens antigos");

      // Delete all existing items for this order
      const { error: deleteItemsError } = await supabase
        .from("order_items")
        .delete()
        .eq("order_id", orderId);

      if (deleteItemsError) {
        console.error("useUpdateOrder: Erro ao deletar itens antigos:", deleteItemsError);
        toast.error("Erro ao substituir os itens do pedido");
        return false;
      }

      console.log("useUpdateOrder: Itens antigos deletados com sucesso");

      // Prepare and insert all new items
      const newItems = cleanedItems.map((item) => {
        const normalizedItem = normalizeOrderItem(item);
        return {
          ...normalizedItem,
          order_id: orderId,
          observation: item.observation
        };
      });

      console.log("useUpdateOrder: Inserindo novos itens:", newItems);

      if (newItems.length > 0) {
        const { error: insertItemsError } = await supabase
          .from("order_items")
          .insert(newItems);

        if (insertItemsError) {
          console.error("useUpdateOrder: Erro ao inserir novos itens:", insertItemsError);
          toast.error("Erro ao adicionar os novos itens do pedido");
          return false;
        }

        console.log("useUpdateOrder: Novos itens inseridos com sucesso");
      }

      toast.success("Pedido atualizado com sucesso");
      await loadOrders();
      return true;
    } catch (error) {
      console.error("useUpdateOrder: Erro inesperado ao atualizar pedido:", error);
      toast.error("Erro inesperado ao atualizar pedido");
      return false;
    }
  };

  return { updateOrder };
};

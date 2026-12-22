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

      const normalizedItems = cleanedItems.map((item) => ({
        ...normalizeOrderItem(item),
        observation: item.observation ?? null,
      }));

      const { error: updateError } = await supabase.rpc("update_order_with_items", {
        p_order_id: orderId,
        p_customer_id: orderData.customer_id ?? null,
        p_customer: orderData.customer ?? null,
        p_order_date: orderDateFormatted ?? new Date().toISOString(),
        p_total: orderData.total ?? 0,
        p_discount: orderData.discount ?? null,
        p_observation: orderData.observation ?? null,
        p_seller: orderData.seller,
        p_items: normalizedItems,
      });

      if (updateError) {
        console.error("useUpdateOrder: Erro ao atualizar pedido:", updateError);
        toast.error("Erro ao atualizar pedido", {
          description: updateError.message,
        });
        return false;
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

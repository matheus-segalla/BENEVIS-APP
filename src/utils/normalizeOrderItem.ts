
import type { OrderItem } from "@/types/orders";

/**
 * Normaliza os campos de um item de pedido para enviar ao banco.
 */
export function normalizeOrderItem(item: OrderItem) {
  return {
    product_id: item.product_id,
    quantity: item.quantity,
    unit_price: item.unit_price,
    subtotal: item.subtotal,
    observation: item.observation || null, // Garantindo que a observação seja incluída
  };
}

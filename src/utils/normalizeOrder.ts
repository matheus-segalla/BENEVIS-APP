
import type { Order } from "@/types/orders";

export function normalizeOrder(order: any): Order {
  return {
    ...order,
    order_date: new Date(order.order_date),
    items: order.items || [],
    observation: order.observation, // Make sure to include observation field
    customer: order.customer ? {
      id: order.customer.id,
      name: order.customer.name,
      phone: order.customer.phone,
      address: order.customer.address,
    } : undefined,
  };
}

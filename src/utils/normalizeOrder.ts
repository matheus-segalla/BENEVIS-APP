
import type { Order } from "@/types/orders";

type RawOrder = Omit<Order, "order_date" | "items"> & {
  order_date: string | Date;
  items?: Order["items"];
};

export function normalizeOrder(order: RawOrder): Order {
  return {
    ...order,
    order_date: new Date(order.order_date),
    items: order.items || [],
    observation: order.observation, // Make sure to include observation field
    customer: order.customer ? {
      name: order.customer.name,
      phone: order.customer.phone,
      address: order.customer.address,
    } : undefined,
  };
}


import { useState } from "react";
import { toast } from "sonner";
import type { OrderItem, Order } from "@/types/orders";
import type { Customer } from "@/types/models";

interface OrderFormData {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  order_date: Date;
  seller?: string; // Add seller field
}

type UseOrderSubmitProps = {
  addOrder: (
    order: Omit<Order, "id" | "items">,
    items: Omit<OrderItem, "id" | "order_id">[]
  ) => Promise<Order | null>;
  updateOrder: (
    orderId: string,
    orderData: Partial<Order>,
    items: Omit<OrderItem, "id" | "order_id">[]
  ) => Promise<boolean>;
};

export const useOrderSubmit = ({
  addOrder,
  updateOrder,
}: UseOrderSubmitProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitOrder = async (
    formData: OrderFormData,
    items: Omit<OrderItem, "id" | "order_id">[],
    total: number,
    existingOrder?: Order,
    isManualClient = false,
    fetchCustomers?: () => Promise<Customer[]>
  ): Promise<boolean> => {
    if (items.length === 0) {
      toast.error("Adicione pelo menos um item ao pedido");
      return false;
    }

    try {
      setIsSubmitting(true);

      const customerData = {
        name: formData.customer_name,
        phone: formData.customer_phone,
        address: formData.customer_address,
      };

      if (existingOrder) {
        // Update existing order
        const success = await updateOrder(
          existingOrder.id,
          {
            customer: customerData,
            order_date: formData.order_date,
            total: total,
            seller: formData.seller // Add seller field
          },
          items
        );
        return success;
      } else {
        // Create new order
        const newOrder = await addOrder(
          {
            customer: customerData,
            order_date: formData.order_date,
            total: total,
            seller: formData.seller // Add seller field
          },
          items
        );

        // Create or update customer if manual client is not selected
        if (!isManualClient && newOrder && fetchCustomers) {
          // After creating the order, refresh the customers list
          await fetchCustomers();
        }

        return !!newOrder;
      }
    } catch (error) {
      console.error("Error submitting order:", error);
      toast.error("Erro ao salvar pedido");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return { isSubmitting, submitOrder };
};

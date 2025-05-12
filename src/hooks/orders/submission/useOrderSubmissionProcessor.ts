
import { toast } from "sonner";
import type { Order, OrderItem } from "@/types/orders";

type OrderSubmissionProcessorProps = {
  addOrder: (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<Order | null>;
  updateOrder: (orderId: string, orderData: Partial<Order>, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<boolean>;
};

export const useOrderSubmissionProcessor = ({ addOrder, updateOrder }: OrderSubmissionProcessorProps) => {
  const processOrderSubmission = async (
    customerId: string,
    formValues: {
      customer_name: string;
      customer_phone: string;
      customer_address: string;
      order_date: Date;
      observation?: string;
      seller?: string;
      is_receipt?: boolean;
    },
    items: OrderItem[],
    total: number,
    existingOrder?: Order,
    isManualClient: boolean = false,
    onCustomerCreated?: () => void
  ) => {
    try {
      console.log("Processing order submission with values:", { formValues, customerId, isManualClient, is_receipt: formValues.is_receipt });
      
      // Convert the seller string to the appropriate type or null
      // Handle the special "none" value to represent no seller
      const sellerValue = formValues.seller && formValues.seller !== "none" ? 
        (["matheus", "marcos", "vinicius", "alexandre"].includes(formValues.seller) ? 
          formValues.seller as "matheus" | "marcos" | "vinicius" | "alexandre" : null) : 
        null;

      // Always set customer_id to null for receipts
      const customerIdToUse = formValues.is_receipt ? null : customerId;

      const orderData: Omit<Order, "id"> = {
        customer_id: customerIdToUse,
        order_date: formValues.order_date,
        total,
        observation: formValues.observation,
        seller: sellerValue,
        is_receipt: !!formValues.is_receipt, // Ensure boolean value
        customer: formValues.is_receipt || isManualClient
          ? {
            name: formValues.customer_name || "",
            phone: formValues.customer_phone || "",
            address: formValues.customer_address || "",
          }
          : undefined,
      };

      console.log("Prepared order data:", orderData);

      let success;
      // Make sure we preserve observation when sanitizing items
      const sanitizedItems = items.map(({ id, order_id, product, ...rest }) => rest);

      if (existingOrder?.id) {
        console.log(`Updating existing order ${existingOrder.id}...`);
        success = await updateOrder(existingOrder.id, orderData, sanitizedItems);
      } else {
        console.log("Creating new order...");
        const newOrder = await addOrder(orderData, sanitizedItems);
        success = !!newOrder;
      }

      if (success) {
        const message = existingOrder?.id 
          ? (formValues.is_receipt ? "Recibo atualizado com sucesso" : "Pedido atualizado com sucesso")
          : (formValues.is_receipt ? "Recibo criado com sucesso" : "Pedido criado com sucesso");
        
        toast.success(message);

        // Always refresh the customer list after creating a customer
        if (typeof onCustomerCreated === "function") {
          onCustomerCreated();
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Erro ao salvar pedido");
      return false;
    }
  };

  return {
    processOrderSubmission
  };
};

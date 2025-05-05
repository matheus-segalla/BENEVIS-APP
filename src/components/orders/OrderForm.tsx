
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";
import OrderItemSelector from "./OrderItemSelector";
import OrderItemsList from "./OrderItemsList";
import OrderFooter from "./OrderFooter";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import { useOrderSubmit } from "@/hooks/orders/useOrderSubmit";
import CustomerSection from "./CustomerSection";
import { Separator } from "@/components/ui/separator";
import type { Customer } from "@/types/models";

const formSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  order_date: z.date(),
});

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  isManualClient?: boolean;
  hideSubmitButtons?: boolean;
  seller?: string; // Add seller prop
};

const OrderForm: React.FC<OrderFormProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient = false,
  hideSubmitButtons = false,
  seller = "" // Default to empty string
}) => {
  const { customers, products, addOrder, updateOrder, fetchCustomers } = useData();

  // Use our custom hooks
  const { items, total, addItem, removeItem, updateItem, resetItems } = useOrderItems(order?.items || []);
  const { isSubmitting, submitOrder } = useOrderSubmit({ addOrder, updateOrder });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: order?.customer?.name || "",
      customer_phone: order?.customer?.phone || "",
      customer_address: order?.customer?.address || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
    },
  });

  useEffect(() => {
    if (order?.items) {
      resetItems(order.items);
    }
  }, [order]);

  const handleFormChange = () => {
    setFormDirty?.(true);
  };
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // Create a wrapper function to cast the fetchCustomers return type
    const fetchCustomersTyped = async (): Promise<Customer[]> => {
      await fetchCustomers();
      return [] as Customer[]; // Return empty array as we just need the fetch to happen
    };

    const success = await submitOrder(
      {
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        customer_address: values.customer_address,
        order_date: values.order_date,
        seller: seller // Pass the seller to the submit function
      },
      items,
      total,
      order,
      isManualClient,
      fetchCustomersTyped
    );

    if (success) {
      resetItems([]);
      setFormDirty?.(false);
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" id="order-form">
        <CustomerSection
          form={form}
          customers={customers}
          onFormChange={handleFormChange}
          onManualChange={() => {}} // We're now handling this at dialog level
          isManualClient={isManualClient}
        />

        {/* Horizontal separator between customer info and product section */}
        <Separator className="my-2 bg-gray-300" />

        <div className="space-y-4">
          <OrderItemSelector
            products={products}
            onAddItem={(newItem) => {
              addItem(newItem);
              handleFormChange();
              return true;
            }}
          />

          <OrderItemsList
            items={items}
            products={products}
            onRemoveItem={(index) => {
              removeItem(index);
              handleFormChange();
            }}
            onUpdateItem={(index, updatedFields) => {
              updateItem(index, updatedFields);
              handleFormChange();
            }}
          />
        </div>

        {!hideSubmitButtons && (
          <OrderFooter
            total={total}
            order={order}
            isSubmitting={isSubmitting}
          />
        )}
      </form>
    </Form>
  );
};

export default OrderForm;

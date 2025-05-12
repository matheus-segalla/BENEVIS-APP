import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useOrderItems } from "./useOrderItems";
import { useOrderSubmit } from "./useOrderSubmit";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";

// Schema updated to make customer fields conditionally required
export const orderFormSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  order_date: z.date(),
  observation: z.string().optional(),
  seller: z.string().optional(),
  is_receipt: z.boolean().optional(),
}).refine((data) => {
  // If it's a receipt, customer fields are not required
  if (data.is_receipt) {
    return true;
  }
  // Otherwise, validate that customer fields are filled
  return !!data.customer_name && !!data.customer_phone && !!data.customer_address;
}, {
  message: "Dados do cliente são obrigatórios para pedidos",
  path: ["customer_name"],
});

export type OrderFormSchema = z.infer<typeof orderFormSchema>;

interface UseOrderFormProps {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isManualClient?: boolean;
  isReceipt?: boolean;
}

export const useOrderForm = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isManualClient = false,
  isReceipt = false,
}: UseOrderFormProps) => {
  const { customers, products, addOrder, updateOrder, fetchCustomers } = useData();

  // Initialize form with react-hook-form, including is_receipt field
  const form = useForm<OrderFormSchema>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      customer_name: order?.customer?.name || "",
      customer_phone: order?.customer?.phone || "",
      customer_address: order?.customer?.address || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
      observation: order?.observation || "",
      seller: order?.seller || "none",
      is_receipt: order?.is_receipt || isReceipt || false,
    },
  });

  // Re-initialize form when order changes
  useEffect(() => {
    if (order) {
      console.log("Re-initializing form with order:", order);
      form.reset({
        customer_name: order.customer?.name || "",
        customer_phone: order.customer?.phone || "",
        customer_address: order.customer?.address || "",
        order_date: order.order_date ? new Date(order.order_date) : new Date(),
        observation: order.observation || "",
        seller: order.seller || "none",
        is_receipt: order.is_receipt || false,
      });
    } else if (isReceipt) {
      // If it's a new receipt, make sure to set is_receipt to true
      form.setValue("is_receipt", true);
    }
  }, [order, form, isReceipt]);

  // Use our custom hooks
  const { items, total, addItem, removeItem, updateItem, resetItems } = useOrderItems(order?.items || []);
  const { 
    isSubmitting, 
    submitOrder, 
    customerConflict, 
    resolveCustomerConflict, 
    clearCustomerConflict 
  } = useOrderSubmit({ addOrder, updateOrder });

  useEffect(() => {
    if (order?.items) {
      resetItems(order.items);
    }
  }, [order, resetItems]);

  const handleFormChange = () => {
    setFormDirty?.(true);
  };
  
  const onSubmit = async (values: OrderFormSchema) => {
    console.log("Form submission started with values:", values);
    
    // Prevent duplicate submissions
    if (isSubmitting) {
      console.log("Submission already in progress, preventing duplicate submission");
      return;
    }
    
    const success = await submitOrder(
      {
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        customer_address: values.customer_address,
        order_date: values.order_date,
        observation: values.observation,
        seller: values.seller,
        is_receipt: values.is_receipt || isReceipt, // Make sure we pass is_receipt correctly
      },
      items,
      total,
      order,
      isManualClient,
      fetchCustomers
    );

    console.log("Form submission completed with success:", success);
    if (success) {
      resetItems([]);
      setFormDirty?.(false);
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    }
  };

  return {
    form,
    customers,
    products,
    items,
    total,
    isSubmitting,
    customerConflict,
    handleFormChange,
    onSubmit,
    addItem,
    removeItem,
    updateItem,
    resolveCustomerConflict,
    clearCustomerConflict
  };
};

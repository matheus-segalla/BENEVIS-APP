
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useOrderItems } from "./useOrderItems";
import { useOrderSubmit } from "./useOrderSubmit";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";

// Create a function to get the schema based on receipt mode
const getOrderFormSchema = (isReceipt: boolean) => {
  // Base schema with common fields for both modes
  const baseSchema = {
    order_date: z.date(),
    observation: z.string().optional(),
    seller: z.string().optional(),
  };
  
  // If it's not a receipt, make customer fields required
  if (!isReceipt) {
    return z.object({
      ...baseSchema,
      customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
      customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
      customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
    });
  } 
  
  // If it's a receipt, make customer fields optional
  return z.object({
    ...baseSchema,
    customer_name: z.string().optional(),
    customer_phone: z.string().optional(),
    customer_address: z.string().optional(),
  });
};

export type OrderFormSchema = z.infer<ReturnType<typeof getOrderFormSchema>>;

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
  
  // Initialize form with react-hook-form
  const form = useForm<OrderFormSchema>({
    resolver: zodResolver(getOrderFormSchema(isReceipt)),
    defaultValues: {
      customer_name: order?.customer?.name || "",
      customer_phone: order?.customer?.phone || "",
      customer_address: order?.customer?.address || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
      observation: order?.observation || "",
      seller: order?.seller || "none",
    },
  });

  // Update the form validation schema when isReceipt changes
  useEffect(() => {
    if (isReceipt) {
      // Clear form errors when switching to receipt mode since fields are now optional
      form.clearErrors();
    }
    
    // Reapply validation on form values when receipt mode changes
    form.trigger();
  }, [isReceipt, form]);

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
    const success = await submitOrder(
      {
        customer_name: values.customer_name || "",
        customer_phone: values.customer_phone || "",
        customer_address: values.customer_address || "",
        order_date: values.order_date,
        observation: values.observation,
        seller: values.seller,
        isReceipt: isReceipt,
      },
      items,
      total,
      order,
      isManualClient,
      fetchCustomers
    );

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
    clearCustomerConflict,
    isReceipt
  };
};

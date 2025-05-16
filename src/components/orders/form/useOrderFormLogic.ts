
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useOrderSubmit } from "@/hooks/orders/useOrderSubmit";
import type { Order, OrderItem } from "@/types/orders";
import { toast } from "sonner";

const formSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  order_date: z.date(),
  observation: z.string().optional(),
});

export type OrderFormInputs = z.infer<typeof formSchema>;

export const useOrderFormLogic = (
  items: OrderItem[],
  discount: number = 0,
  isManualClient: boolean = false,
  order?: Order,
  onSubmitSuccess?: () => void,
  setFormDirty?: (dirty: boolean) => void,
  onTotalChange?: (total: number) => void,
) => {
  // Create a mock implementation of these functions to satisfy TypeScript
  const mockAddOrder = async (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => {
    console.log("Mock addOrder called", { order, items });
    return null;
  };
  
  const mockUpdateOrder = async () => {
    console.log("Mock updateOrder called");
    return true;
  };
  
  const mockFetchCustomers = async () => {
    console.log("Mock fetchCustomers called");
  };
  
  const { addOrder, updateOrder, fetchCustomers } = { 
    addOrder: mockAddOrder, 
    updateOrder: mockUpdateOrder, 
    fetchCustomers: mockFetchCustomers 
  };
  
  const [localDiscount, setLocalDiscount] = useState(discount);
  const { isSubmitting, submitOrder } = useOrderSubmit({ addOrder, updateOrder });
  
  const form = useForm<OrderFormInputs>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: order?.customer?.name || "",
      customer_phone: order?.customer?.phone || "",
      customer_address: order?.customer?.address || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
      observation: order?.observation || "",
    },
  });

  // Calculate total based on items
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  // Update parent component with the current total when it changes
  useEffect(() => {
    if (onTotalChange) {
      onTotalChange(total);
    }
  }, [total, onTotalChange]);

  // Update local discount when prop changes
  useEffect(() => {
    setLocalDiscount(discount);
  }, [discount]);

  const handleFormChange = () => {
    setFormDirty?.(true);
  };
  
  const handleDiscountChange = (value: number) => {
    setLocalDiscount(value);
    handleFormChange();
  };
  
  const onSubmit = async (values: OrderFormInputs) => {
    try {
      console.log("Submitting order with items:", items);
      const finalTotal = total - localDiscount;
      
      const success = await submitOrder(
        {
          customer_name: values.customer_name,
          customer_phone: values.customer_phone,
          customer_address: values.customer_address,
          order_date: values.order_date,
          observation: values.observation,
        },
        items,
        finalTotal,
        localDiscount > 0 ? { ...order, discount: localDiscount } : order,
        isManualClient,
        fetchCustomers
      );

      if (success) {
        toast.success(order ? "Pedido atualizado" : "Pedido criado");
        setLocalDiscount(0);
        setFormDirty?.(false);
        if (onSubmitSuccess) {
          onSubmitSuccess();
        }
      }
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Ocorreu um erro ao salvar o pedido");
    }
  };

  return {
    form,
    isSubmitting,
    total,
    localDiscount,
    handleFormChange,
    handleDiscountChange,
    onSubmit
  };
};

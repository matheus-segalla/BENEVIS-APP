import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { Order, OrderItem } from "@/types/orders";
import { SellerType } from "@/components/shared/SellerSelect";
import { Customer } from "@/types/models";
import { showSellerValidationToast } from "@/utils/sellerNotification";
import { useIsNativeApp } from "@/hooks/useIsNativeApp";
import { calculateDiscountedTotal, sumCurrency } from "@/lib/money";

export interface OrderFormInputs {
  customer_id: string;
  customer_name: string;
  customer_address: string; 
  customer_phone: string;
  observation: string;
  order_date: string;
  seller: SellerType;
}

export const useOrderFormLogic = (
  items: OrderItem[],
  discount: number = 0,
  isManualClient: boolean,
  order?: Order,
  onSubmitSuccess?: () => void,
  setFormDirty?: (dirty: boolean) => void,
  onTotalChange?: (total: number) => void,
  addOrder?: (orderData: any, orderItems: OrderItem[]) => Promise<any>,
  updateOrder?: (orderId: string, orderData: Partial<Order>, orderItems: OrderItem[]) => Promise<boolean>,
  fetchCustomers?: () => Promise<Customer[] | void>
) => {
  const isNativeApp = useIsNativeApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [total, setTotal] = useState(0);
  const [localDiscount, setLocalDiscount] = useState(discount);
  
  // Format the order date for the form, ensuring we don't lose the day due to timezone
  const formatOrderDate = (date?: Date) => {
    if (!date) {
      // Today's date with local timezone handling
      const today = new Date();
      return today.toISOString().split('T')[0]; // YYYY-MM-DD format
    }
    
    // Format the provided date, preserving the day
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`; // YYYY-MM-DD format
  };
  
  const defaultValues: OrderFormInputs = {
    customer_id: order?.customer_id || "",
    // Always show customer information if available, regardless of client type
    customer_name: order?.customer?.name || "",
    customer_address: order?.customer?.address || "",
    customer_phone: order?.customer?.phone || "",
    observation: order?.observation || "",
    order_date: order ? formatOrderDate(order.order_date) : formatOrderDate(new Date()),
    seller: order?.seller || null // Start with null
  };
  
  const form = useForm<OrderFormInputs>({
    defaultValues
  });
  
  // Update form when order changes
  useEffect(() => {
    if (order) {
      form.reset({
        customer_id: order.customer_id || "",
        // Always display customer information if available
        customer_name: order.customer?.name || "",
        customer_address: order.customer?.address || "",
        customer_phone: order.customer?.phone || "",
        observation: order.observation || "",
        order_date: formatOrderDate(order.order_date),
        seller: order.seller // Use order.seller directly without fallback
      });
    }
  }, [order, form]);
  
  // Calculate total when items change
  useEffect(() => {
    const calculatedTotal = sumCurrency(items.map((item) => item.subtotal || 0));
    setTotal(calculatedTotal);
    
    if (onTotalChange) {
      onTotalChange(calculatedTotal);
    }
  }, [items, onTotalChange]);
  
  // Update local discount when prop changes
  useEffect(() => {
    setLocalDiscount(discount);
  }, [discount]);
  
  const handleFormChange = () => {
    if (setFormDirty) {
      setFormDirty(true);
    }
  };
  
  const handleDiscountChange = (value: number) => {
    setLocalDiscount(value);
  };
  
  const onSubmit = async (formData: OrderFormInputs) => {
    if (items.length === 0) {
      toast.error("Adicione pelo menos um item ao pedido");
      return;
    }
    
    // Validate that seller is selected with platform-specific message
    if (!formData.seller) {
      showSellerValidationToast(isNativeApp);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const finalTotal = calculateDiscountedTotal(total, localDiscount);
      
      // Create a proper Date object from the form's date string
      // This ensures we keep the correct date
      const dateParts = formData.order_date.split('-');
      const year = parseInt(dateParts[0], 10);
      const month = parseInt(dateParts[1], 10) - 1; // Months are 0-indexed
      const day = parseInt(dateParts[2], 10);
      
      // Create date with noon time to avoid timezone issues
      const orderDate = new Date(year, month, day, 12, 0, 0);
      
      console.log("Data do pedido (form):", formData.order_date);
      console.log("Data do pedido (objeto):", orderDate);
      
      const orderData: Partial<Order> = {
        total: finalTotal,
        discount: localDiscount > 0 ? localDiscount : undefined,
        observation: formData.observation,
        order_date: orderDate,
        seller: formData.seller // Use the selected seller
      };
      
      // Add customer data if manual client or customer_id if selected from list
      if (isManualClient) {
        orderData.customer = {
          name: formData.customer_name,
          address: formData.customer_address || "",
          phone: formData.customer_phone || ""
        };
      } else {
        orderData.customer_id = formData.customer_id;
      }
      
      let success = false;
      
      // Update existing order
      if (order && order.id && updateOrder) {
        success = await updateOrder(order.id, orderData, items);
      } 
      // Create new order
      else if (addOrder) {
        const result = await addOrder(orderData, items);
        success = !!result;
      }
      
      if (success && onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      console.error("Error submitting order:", error);
    } finally {
      setIsSubmitting(false);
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

export default useOrderFormLogic;

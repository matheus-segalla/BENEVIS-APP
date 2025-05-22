
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import type { Order, OrderItem } from "@/types/orders";
import { SellerType } from "@/components/shared/SellerSelect";

export interface OrderFormInputs {
  customer_id: string;
  customer_name: string;
  customer_address: string; 
  customer_phone: string;
  observation: string;
  order_date: string; // Added order_date field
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
  fetchCustomers?: () => Promise<void>
) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [total, setTotal] = useState(0);
  const [localDiscount, setLocalDiscount] = useState(discount);
  
  // Format the order date for the form
  const formatOrderDate = (date?: Date) => {
    if (!date) return new Date().toISOString().split('T')[0]; // Today's date by default
    return new Date(date).toISOString().split('T')[0];
  };
  
  const defaultValues: OrderFormInputs = {
    customer_id: order?.customer_id || "",
    customer_name: (isManualClient && order?.customer?.name) || "",
    customer_address: (isManualClient && order?.customer?.address) || "",
    customer_phone: (isManualClient && order?.customer?.phone) || "",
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
        customer_name: (isManualClient && order.customer?.name) || "",
        customer_address: (isManualClient && order.customer?.address) || "",
        customer_phone: (isManualClient && order.customer?.phone) || "",
        observation: order.observation || "",
        order_date: formatOrderDate(order.order_date),
        seller: order.seller // Use order.seller directly without fallback
      });
    }
  }, [order, form, isManualClient]);
  
  // Calculate total when items change
  useEffect(() => {
    const calculatedTotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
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
      alert("Adicione pelo menos um item ao pedido");
      return;
    }
    
    // Validate that seller is selected
    if (!formData.seller) {
      alert("Selecione um vendedor");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const finalTotal = total - localDiscount;
      
      const orderData: Partial<Order> = {
        total: finalTotal,
        discount: localDiscount > 0 ? localDiscount : undefined,
        observation: formData.observation,
        order_date: new Date(formData.order_date), // Convert string to Date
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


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
  onTotalChange?: (total: number) => void
) => {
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
    seller: order?.seller || null // Ensure we use the actual seller value from order
  };
  
  console.log("useOrderFormLogic: Inicializando com seller:", order?.seller);
  console.log("useOrderFormLogic: DefaultValues:", defaultValues);
  
  const form = useForm<OrderFormInputs>({
    defaultValues
  });
  
  // Update form when order changes - with better synchronization
  useEffect(() => {
    if (order) {
      console.log("useOrderFormLogic: Atualizando formulário com pedido:", order.id, "seller:", order.seller);
      
      const formValues = {
        customer_id: order.customer_id || "",
        // Always display customer information if available
        customer_name: order.customer?.name || "",
        customer_address: order.customer?.address || "",
        customer_phone: order.customer?.phone || "",
        observation: order.observation || "",
        order_date: formatOrderDate(order.order_date),
        seller: order.seller // Directly use the order seller without fallback to null
      };
      
      console.log("useOrderFormLogic: Resetando formulário com valores:", formValues);
      form.reset(formValues);
      
      // Force update the seller field specifically to ensure it's set
      form.setValue('seller', order.seller);
      
      // Wait a bit and then log the current values to verify synchronization
      setTimeout(() => {
        const currentValues = form.getValues();
        console.log("useOrderFormLogic: Valores atuais do formulário após reset:", currentValues);
        console.log("useOrderFormLogic: Seller atual no formulário:", currentValues.seller);
      }, 100);
    }
  }, [order, form]);
  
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
  
  // Simplified onSubmit since submission is now handled externally
  const onSubmit = async (formData: OrderFormInputs) => {
    // This is now a no-op since submission is handled in the EditOrderDialog
    console.log("Form submission handled externally");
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

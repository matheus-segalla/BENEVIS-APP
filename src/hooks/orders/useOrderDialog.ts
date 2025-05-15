import { useState, useEffect } from "react";
import type { Order } from "@/types/orders";

export const useOrderDialog = (
  isOpen: boolean,
  onOpenChange: (open: boolean) => void,
  order?: Order
) => {
  const [formDirty, setFormDirty] = useState(false);
  const [isManualClient, setIsManualClient] = useState(false);
  const [discount, setDiscount] = useState<number>(0);
  const [dynamicTotal, setDynamicTotal] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // For the confirmation dialog
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Initialize discount when order changes or dialog opens
  useEffect(() => {
    if (order && isOpen) {
      setDiscount(order.discount || 0);
      setDynamicTotal(order.total || 0);
      // If it's an existing order with customer info but no customer_id, it's a manual client
      setIsManualClient(!order.customer_id && !!order.customer);
    } else if (!order && isOpen) {
      // Reset discount for new orders
      setDiscount(0);
      setDynamicTotal(0);
      setIsManualClient(false);
    }
  }, [order, isOpen]);

  // Reset form dirty state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormDirty(false);
      setPendingClose(false);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  // Effect to handle dialog closing after confirmation
  useEffect(() => {
    if (pendingClose && !showConfirmDialog) {
      onOpenChange(false);
      setPendingClose(false);
    }
  }, [pendingClose, showConfirmDialog, onOpenChange]);

  const handleOpenChange = (open: boolean) => {
    // If attempting to close and form is dirty, show confirmation
    if (!open && formDirty) {
      setShowConfirmDialog(true);
      return;
    }
    // Otherwise proceed with normal close
    onOpenChange(open);
  };

  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    setPendingClose(true);
  };

  const handleCancelClose = () => {
    setShowConfirmDialog(false);
  };

  const handleDiscountChange = (value: number) => {
    setDiscount(value);
    setFormDirty(true);
  };

  const handleTotalChange = (total: number) => {
    setDynamicTotal(total);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      // Get the form element and submit it programmatically
      const formElement = document.getElementById('order-form') as HTMLFormElement;
      if (formElement) {
        const submitEvent = new Event('submit', { cancelable: true, bubbles: true });
        const success = formElement.dispatchEvent(submitEvent);
        
        if (!success) {
          console.error("Form validation failed");
        }
      } else {
        console.error("Order form not found");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formDirty,
    setFormDirty,
    isManualClient,
    setIsManualClient,
    discount,
    dynamicTotal,
    isSubmitting,
    showConfirmDialog,
    setShowConfirmDialog,
    handleOpenChange,
    handleConfirmClose,
    handleCancelClose,
    handleDiscountChange,
    handleTotalChange,
    handleSubmit,
  };
};

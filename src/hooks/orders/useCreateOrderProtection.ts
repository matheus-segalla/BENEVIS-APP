import { useState, useEffect } from "react";
import type { OrderItem } from "@/types/orders";
import { UseFormReturn } from "react-hook-form";
import { OrderFormInputs } from "@/hooks/orders/useOrderFormLogic";

export const useCreateOrderProtection = (
  isOpen: boolean,
  onClose: () => void,
  items: OrderItem[],
  discount: number,
  form: UseFormReturn<OrderFormInputs>
) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Effect to handle dialog closing after confirmation
  useEffect(() => {
    if (pendingClose && !showConfirmDialog) {
      onClose();
      setPendingClose(false);
    }
  }, [pendingClose, showConfirmDialog, onClose]);

  // Reset states when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setShowConfirmDialog(false);
      setPendingClose(false);
    }
  }, [isOpen]);

  // Check if there are unsaved changes
  const hasUnsavedChanges = () => {
    if (!form) return false;

    const formValues = form.getValues();
    
    // Check if any form fields are filled
    const hasFormData = 
      (formValues.customer_id && formValues.customer_id.trim() !== '') ||
      (formValues.customer_name && formValues.customer_name.trim() !== '') ||
      (formValues.customer_phone && formValues.customer_phone.trim() !== '') ||
      (formValues.customer_address && formValues.customer_address.trim() !== '') ||
      (formValues.observation && formValues.observation.trim() !== '') ||
      formValues.seller !== null;

    // Check if there are items or discount
    const hasItems = items.length > 0;
    const hasDiscount = discount > 0;

    return hasFormData || hasItems || hasDiscount;
  };

  const handleOpenChange = (open: boolean) => {
    // If attempting to close and there are unsaved changes, show confirmation
    if (!open && hasUnsavedChanges()) {
      setShowConfirmDialog(true);
      return;
    }
    // Otherwise proceed with normal close
    onClose();
  };

  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    setPendingClose(true);
  };

  const handleCancelClose = () => {
    setShowConfirmDialog(false);
  };

  return {
    showConfirmDialog,
    setShowConfirmDialog,
    handleOpenChange,
    handleConfirmClose,
    handleCancelClose,
  };
};

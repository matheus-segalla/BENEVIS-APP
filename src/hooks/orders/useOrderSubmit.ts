
import { useState } from "react";
import { toast } from "sonner";
import type { Order, OrderItem } from "@/types/orders";
import { useCustomerConflictState } from "./customer/useCustomerConflictState";
import { useCustomerOperations } from "./customer/useCustomerOperations";
import { useConflictResolution } from "./customer/useConflictResolution";
import { useOrderSubmissionProcessor } from "./submission/useOrderSubmissionProcessor";

type OrderSubmitOptions = {
  addOrder: (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<Order | null>;
  updateOrder: (orderId: string, orderData: Partial<Order>, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<boolean>;
};

export const useOrderSubmit = ({ addOrder, updateOrder }: OrderSubmitOptions) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Use our extracted hooks
  const { 
    customerConflict, 
    setCustomerConflict, 
    pendingSubmission, 
    setPendingSubmission,
    clearCustomerConflict 
  } = useCustomerConflictState();
  
  const { findOrCreateCustomer } = useCustomerOperations(setCustomerConflict);
  const { processOrderSubmission } = useOrderSubmissionProcessor({ addOrder, updateOrder });

  // This function needs to be defined before it's passed to useConflictResolution
  const continueSubmission = async (customerIdOrConflict: string) => {
    if (!pendingSubmission) return false;
    
    const { formValues, items, total, existingOrder, isManualClient, onCustomerCreated } = pendingSubmission;
    
    if (customerIdOrConflict === 'CONFLICT') {
      // The conflict is already set in state, we need to wait for resolution
      return false;
    }
    
    try {
      console.log("Continuing submission with customer ID:", customerIdOrConflict);
      const result = await processOrderSubmission(
        customerIdOrConflict,
        formValues,
        items,
        total,
        existingOrder,
        isManualClient,
        onCustomerCreated
      );
      return result;
    } finally {
      setIsSubmitting(false); // Reset the submitting state regardless of outcome
    }
  };

  // Now we can use the hook that needs continueSubmission
  const { resolveCustomerConflict } = useConflictResolution(
    customerConflict,
    pendingSubmission,
    setIsSubmitting,
    clearCustomerConflict,
    continueSubmission
  );

  const submitOrder = async (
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
    if (items.length === 0) {
      toast.error("Adicione pelo menos um item ao pedido");
      return false;
    }

    // If already submitting, don't allow another submission
    if (isSubmitting) {
      console.log("Submission already in progress, preventing duplicate submission");
      return false;
    }

    // Set submitting state immediately to prevent double-clicks
    setIsSubmitting(true);

    try {
      console.log("Order submission started with values:", formValues);
      
      // Store the submission details in case we need to handle a conflict
      setPendingSubmission({
        formValues,
        items,
        total,
        existingOrder,
        isManualClient,
        onCustomerCreated
      });

      // For receipts, skip customer creation and directly process the submission
      if (formValues.is_receipt) {
        console.log("Processing receipt submission - skipping customer check");
        // For receipts, we use a null customer ID directly in processOrderSubmission
        const result = await processOrderSubmission(
          "", // This will be converted to null for receipts in processOrderSubmission
          formValues,
          items,
          total,
          existingOrder,
          true, // Always treat receipts as manual clients
          onCustomerCreated
        );
        
        // Reset submission state if not waiting for conflict resolution
        if (!customerConflict) {
          setIsSubmitting(false);
        }
        return result;
      }

      // Try to find or create the customer (only for regular orders, not receipts)
      console.log("Finding or creating customer");
      const customerIdOrConflict = await findOrCreateCustomer({
        name: formValues.customer_name,
        phone: formValues.customer_phone,
        address: formValues.customer_address,
      });

      console.log("Customer operation result:", customerIdOrConflict);

      // If we got back a real customer ID, continue with submission
      if (customerIdOrConflict !== 'CONFLICT') {
        console.log("No conflict detected, continuing with submission");
        const result = await continueSubmission(customerIdOrConflict);
        // Only reset isSubmitting if we're not waiting for conflict resolution
        if (!customerConflict) {
          setIsSubmitting(false);
        }
        return result;
      }
      
      console.log("Customer conflict detected, awaiting resolution");
      // If we got a conflict, we've already stored the submission and set the conflict state
      // We'll wait for the user to resolve it via the dialog
      return false;
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Erro ao salvar pedido");
      setIsSubmitting(false);
      return false;
    }
  };

  return {
    isSubmitting,
    submitOrder,
    customerConflict,
    resolveCustomerConflict,
    clearCustomerConflict,
  };
};

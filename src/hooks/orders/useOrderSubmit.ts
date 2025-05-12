
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Order, OrderItem } from "@/types/orders";
import { findCustomerConflict, createOrUpdateCustomer } from "@/utils/customerUtils";

type OrderSubmitOptions = {
  addOrder: (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<Order | null>;
  updateOrder: (orderId: string, orderData: Partial<Order>, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<boolean>;
};

export const useOrderSubmit = ({ addOrder, updateOrder }: OrderSubmitOptions) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customerConflict, setCustomerConflict] = useState<{
    existing: { id: string; name: string; phone: string; address: string };
    new: { name: string; phone: string; address: string };
  } | null>(null);
  const [pendingSubmission, setPendingSubmission] = useState<{
    formValues: any;
    items: OrderItem[];
    total: number;
    existingOrder?: Order;
    isManualClient: boolean;
    onCustomerCreated?: () => void;
  } | null>(null);

  const findOrCreateCustomer = async (customerData: { name: string; phone: string; address: string }) => {
    try {
      // Check for customer conflict first
      const conflictingCustomer = await findCustomerConflict(customerData);
      
      if (conflictingCustomer) {
        // Return a special value to indicate conflict
        setCustomerConflict({
          existing: {
            id: conflictingCustomer.id!,
            name: conflictingCustomer.name,
            phone: conflictingCustomer.phone,
            address: conflictingCustomer.address,
          },
          new: customerData,
        });
        return 'CONFLICT';
      }

      // No conflict, proceed normally
      const { data: existingCustomers, error: searchError } = await supabase
        .from('customers')
        .select('id, name, phone, address')
        .eq('phone', customerData.phone);

      if (searchError) throw searchError;

      if (existingCustomers && existingCustomers.length > 0) {
        if (existingCustomers[0].address !== customerData.address) {
          await supabase
            .from('customers')
            .update({ address: customerData.address })
            .eq('id', existingCustomers[0].id);
        }
        return existingCustomers[0].id;
      }

      const { data: newCustomer, error: createError } = await supabase
        .from('customers')
        .insert(customerData)
        .select('id')
        .single();

      if (createError) throw createError;
      return newCustomer.id;
    } catch (error) {
      console.error("Error handling customer:", error);
      throw error;
    }
  };

  const resolveCustomerConflict = async (choice: "existing" | "new" | "update") => {
    if (!customerConflict || !pendingSubmission) return;
    
    try {
      let customerId: string | null = null;
      
      if (choice === "existing") {
        customerId = customerConflict.existing.id;
      } else if (choice === "new") {
        const { data: newCustomer, error } = await supabase
          .from('customers')
          .insert(customerConflict.new)
          .select('id')
          .single();
          
        if (error) throw error;
        customerId = newCustomer.id;
      } else if (choice === "update") {
        const { error } = await supabase
          .from('customers')
          .update({ 
            name: customerConflict.new.name,
            address: customerConflict.new.address 
          })
          .eq('id', customerConflict.existing.id);
          
        if (error) throw error;
        customerId = customerConflict.existing.id;
      }

      if (customerId) {
        // Continue with order submission now that we have a customer ID
        await continueSubmission(customerId);
      } else {
        throw new Error("Failed to resolve customer conflict");
      }
    } catch (error) {
      console.error("Error resolving customer conflict:", error);
      toast.error("Erro ao resolver conflito de cliente");
    } finally {
      // Clear state
      setCustomerConflict(null);
      setPendingSubmission(null);
      setIsSubmitting(false); // Make sure to reset submission state
    }
  };

  const continueSubmission = async (customerIdOrConflict: string) => {
    if (!pendingSubmission) return false;
    
    const { formValues, items, total, existingOrder, isManualClient, onCustomerCreated } = pendingSubmission;
    
    if (customerIdOrConflict === 'CONFLICT') {
      // The conflict is already set in state, we need to wait for resolution
      return false;
    }
    
    try {
      // Convert the seller string to the appropriate type or null
      // Handle the special "none" value to represent no seller
      const sellerValue = formValues.seller && formValues.seller !== "none" ? 
        (["matheus", "marcos", "vinicius", "alexandre"].includes(formValues.seller) ? 
          formValues.seller as "matheus" | "marcos" | "vinicius" | "alexandre" : null) : 
        null;

      const orderData: Omit<Order, "id"> = {
        customer_id: customerIdOrConflict,
        order_date: formValues.order_date,
        total,
        observation: formValues.observation,
        seller: sellerValue, // Use the properly typed value
        is_receipt: formValues.is_receipt,
        customer: isManualClient
          ? {
            name: formValues.customer_name,
            phone: formValues.customer_phone,
            address: formValues.customer_address,
          }
          : undefined,
      };

      let success;
      // Make sure we preserve observation when sanitizing items
      const sanitizedItems = items.map(({ id, order_id, product, ...rest }) => rest);

      if (existingOrder?.id) {
        success = await updateOrder(existingOrder.id, orderData, sanitizedItems);
      } else {
        const newOrder = await addOrder(orderData, sanitizedItems);
        success = !!newOrder;
      }

      if (success) {
        toast.success(existingOrder?.id ? "Pedido atualizado com sucesso" : "Pedido criado com sucesso");

        // Always refresh the customer list after creating a customer
        if (typeof onCustomerCreated === "function") {
          onCustomerCreated();
        }

        return true;
      }
      return false;
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Erro ao salvar pedido");
      return false;
    } finally {
      setIsSubmitting(false); // Reset the submitting state regardless of outcome
    }
  };

  const submitOrder = async (
    formValues: {
      customer_name: string;
      customer_phone: string;
      customer_address: string;
      order_date: Date;
      observation?: string;
      seller?: string;
      is_receipt?: boolean; // Added is_receipt to the type definition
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
      return false;
    }

    setIsSubmitting(true);

    try {
      // Store the submission details in case we need to handle a conflict
      setPendingSubmission({
        formValues,
        items,
        total,
        existingOrder,
        isManualClient,
        onCustomerCreated
      });

      // Don't create customers for receipts
      if (formValues.is_receipt) {
        const result = await continueSubmission('manual-receipt-customer');
        // Only reset isSubmitting if we're not waiting for conflict resolution
        if (!customerConflict) {
          setIsSubmitting(false);
        }
        return result;
      }

      // Try to find or create the customer
      const customerIdOrConflict = await findOrCreateCustomer({
        name: formValues.customer_name,
        phone: formValues.customer_phone,
        address: formValues.customer_address,
      });

      // If we got back a real customer ID, continue with submission
      if (customerIdOrConflict !== 'CONFLICT') {
        const result = await continueSubmission(customerIdOrConflict);
        // Only reset isSubmitting if we're not waiting for conflict resolution
        if (!customerConflict) {
          setIsSubmitting(false);
        }
        return result;
      }
      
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
    clearCustomerConflict: () => {
      setCustomerConflict(null);
      setIsSubmitting(false); // Also reset submission state
    },
  };
};

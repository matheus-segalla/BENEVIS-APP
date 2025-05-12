
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { CustomerConflict } from "./useCustomerConflictState";

export const useConflictResolution = (
  customerConflict: CustomerConflict, 
  pendingSubmission: any | null,
  setIsSubmitting: (isSubmitting: boolean) => void,
  clearCustomerConflict: () => void,
  continueSubmission: (customerId: string) => Promise<boolean>
) => {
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
      clearCustomerConflict();
      setIsSubmitting(false); // Make sure to reset submission state
    }
  };

  return {
    resolveCustomerConflict
  };
};

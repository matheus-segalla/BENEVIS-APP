
import { supabase } from "@/integrations/supabase/client";
import { findCustomerConflict } from "@/utils/customerUtils";
import type { CustomerConflict } from "./useCustomerConflictState";

export const useCustomerOperations = (
  setCustomerConflict: (conflict: CustomerConflict) => void
) => {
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

  return {
    findOrCreateCustomer
  };
};

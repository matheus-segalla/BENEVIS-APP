import { supabase } from "@/integrations/supabase/client";

type CustomerData = {
  name: string;
  phone: string;
  address: string;
  id?: string;
};

export const findCustomerConflict = async (
  customerData: CustomerData
): Promise<CustomerData | null> => {
  try {
    // Check if a customer with this phone already exists but has a different name
    const { data: existingCustomers, error } = await supabase
      .from('customers')
      .select('id, name, phone, address')
      .eq('phone', customerData.phone);

    if (error) throw error;

    // If we found a customer with this phone number
    if (existingCustomers && existingCustomers.length > 0) {
      const existingCustomer = existingCustomers[0];
      
      // Check if the name is different - that's our conflict case
      if (existingCustomer.name.toLowerCase() !== customerData.name.toLowerCase()) {
        return existingCustomer;
      }
    }

    // No conflict found
    return null;
  } catch (error) {
    console.error("Error checking for customer conflict:", error);
    return null;
  }
};

export const createOrUpdateCustomer = async (
  customerData: CustomerData,
  existingCustomerId?: string,
  shouldUpdate = false
): Promise<string | null> => {
  try {
    // If we have an existing ID and should update, update the customer
    if (existingCustomerId && shouldUpdate) {
      const { error } = await supabase
        .from('customers')
        .update({
          name: customerData.name,
          address: customerData.address,
        })
        .eq('id', existingCustomerId);

      if (error) throw error;
      return existingCustomerId;
    }
    
    // If we have an existing ID but shouldn't update, just return it
    if (existingCustomerId && !shouldUpdate) {
      return existingCustomerId;
    }

    // Otherwise, create a new customer
    const { data: newCustomer, error } = await supabase
      .from('customers')
      .insert({
        name: customerData.name,
        phone: customerData.phone,
        address: customerData.address,
      })
      .select('id')
      .single();

    if (error) throw error;
    return newCustomer.id;
  } catch (error) {
    console.error("Error creating or updating customer:", error);
    return null;
  }
};

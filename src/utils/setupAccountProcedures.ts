

import { supabase } from "@/integrations/supabase/client";

/**
 * Sets up stored procedures for account operations
 */
export const setupAccountProcedures = async () => {
  try {
    console.log("Setting up account procedures...");
    
    // First check if the functions already exist
    const { data: existingFunctions, error: fnError } = await supabase
      .rpc<string[]>('get_user_defined_functions');
    
    if (fnError) throw fnError;
    
    const functionNames = existingFunctions?.map(fn => fn.toLowerCase()) || [];
    
    // Create the function to get account payments
    if (!functionNames.includes('get_account_payments')) {
      await supabase.rpc<void, string>(
        'create_get_payments_function'
      );
      console.log("Created get_account_payments function");
    }
    
    // Create the function to add a payment to an account
    if (!functionNames.includes('add_account_payment')) {
      await supabase.rpc<void, string>(
        'create_add_payment_function'
      );
      console.log("Created add_account_payment function");
    }
    
    // Create the function to add an item to an account
    if (!functionNames.includes('add_account_item')) {
      await supabase.rpc<void, string>(
        'create_add_item_function'
      );
      console.log("Created add_account_item function");
    }
    
    console.log("Account procedures setup complete!");
    return true;
  } catch (error) {
    console.error("Error setting up account procedures:", error);
    return false;
  }
};



import { supabase } from "@/integrations/supabase/client";

export async function setupAccountProcedures() {
  try {
    // Check if procedures already exist
    const { data: functionData, error: checkError } = await supabase
      .rpc('get_user_defined_functions');
    
    if (checkError) {
      console.error("Error checking functions:", checkError);
      return;
    }
    
    const functions = functionData || [];
    
    const hasGetPaymentsFunc = functions.some(f => f.name === 'get_account_payments');
    const hasAddPaymentFunc = functions.some(f => f.name === 'add_account_payment');
    const hasAddItemFunc = functions.some(f => f.name === 'add_account_item');

    if (!hasGetPaymentsFunc) {
      // Create get_account_payments function
      await supabase.rpc('create_get_payments_function');
    }

    if (!hasAddPaymentFunc) {
      // Create add_account_payment function
      await supabase.rpc('create_add_payment_function');
    }

    if (!hasAddItemFunc) {
      // Create add_account_item function
      await supabase.rpc('create_add_item_function');
    }

    console.log("Account procedures setup complete");
  } catch (error) {
    console.error("Error setting up account procedures:", error);
  }
}

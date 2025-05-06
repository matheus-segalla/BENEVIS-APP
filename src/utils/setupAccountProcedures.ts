
import { supabase } from "@/integrations/supabase/client";

// Define types for RPC function parameters
type AccountIdParam = {
  account_id_param: string;
};

type AccountPaymentParam = AccountIdParam & {
  payment_amount: number;
};

type AccountItemParam = {
  customer_id_param: string;
  description_param: string;
  amount_param: number;
  type_param: string;
  product_id_param?: string | null;
  quantity_param?: number | null;
  unit_price_param?: number | null;
  retirada_por_param?: string | null;
};

export const setupAccountProcedures = async () => {
  try {
    // This function can be called during app initialization to ensure
    // all necessary RPC functions are set up in Supabase
    
    // We're not actually executing any SQL here, just checking if the functions exist
    const { data: getAccountItemsData, error: getAccountItemsError } = await supabase
      .rpc<any>('get_account_items', { 
        account_id_param: '00000000-0000-0000-0000-000000000000' 
      } as AccountIdParam);
      
    if (getAccountItemsError && getAccountItemsError.message.includes("function does not exist")) {
      console.warn("get_account_items function doesn't exist in Supabase");
    }
    
    const { data: getAccountPaymentsData, error: getAccountPaymentsError } = await supabase
      .rpc<any>('get_account_payments', { 
        account_id_param: '00000000-0000-0000-0000-000000000000' 
      } as AccountIdParam);
      
    if (getAccountPaymentsError && getAccountPaymentsError.message.includes("function does not exist")) {
      console.warn("get_account_payments function doesn't exist in Supabase");
    }
    
    const { data: addAccountPaymentData, error: addAccountPaymentError } = await supabase
      .rpc<boolean>('add_account_payment', { 
        account_id_param: '00000000-0000-0000-0000-000000000000',
        payment_amount: 0
      } as AccountPaymentParam);
      
    if (addAccountPaymentError && addAccountPaymentError.message.includes("function does not exist")) {
      console.warn("add_account_payment function doesn't exist in Supabase");
    }
    
    const { data: addAccountItemData, error: addAccountItemError } = await supabase
      .rpc<boolean>('add_account_item', {
        customer_id_param: '00000000-0000-0000-0000-000000000000',
        description_param: '',
        amount_param: 0,
        type_param: 'debit',
        product_id_param: null,
        quantity_param: null,
        unit_price_param: null,
        retirada_por_param: null
      } as AccountItemParam);
      
    if (addAccountItemError && addAccountItemError.message.includes("function does not exist")) {
      console.warn("add_account_item function doesn't exist in Supabase");
    }
    
    return true;
  } catch (error) {
    console.error("Error checking account procedures:", error);
    return false;
  }
};


import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

export const useAccountData = (customerId: string) => {
  const [account, setAccount] = useState<any | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAccountCleared, setIsAccountCleared] = useState(false);

  const fetchAccountData = async () => {
    setLoading(true);

    try {
      // First check if account was cleared (moved to history)
      const { data: clearedCheck } = await (supabase.rpc as any)(
        'check_account_cleared',
        { customer_id_param: customerId }
      );

      if (clearedCheck) {
        setIsAccountCleared(true);
        setAccount(null);
        setItems([]);
        setPayments([]);
        setLoading(false);
        return;
      }

      // Fetch account
      const { data: accountData, error: accountError } = await supabase
        .from('accounts')
        .select('*')
        .eq('customer_id', customerId)
        .single();
        
      if (accountError) {
        if (accountError.code === 'PGRST116') {
          // No account found for this customer
          setAccount(null);
        } else {
          console.error("Error fetching account:", accountError);
          toast.error("Erro ao carregar dados da conta");
        }
        setLoading(false);
        return;
      }
      
      setAccount(accountData);
      
      if (accountData) {
        // Fetch account items
        const { data: itemsData, error: itemsError } = await supabase
          .from('account_items')
          .select('*')
          .eq('account_id', accountData.id)
          .order('created_at', { ascending: false });
          
        if (itemsError) {
          console.error("Error fetching account items:", itemsError);
          toast.error("Erro ao carregar itens da conta");
        } else {
          setItems(itemsData || []);
        }
        
        // Use RPC function instead of direct table query
        // Need to cast as any since TypeScript doesn't know about our custom functions
        const { data: paymentsData, error: paymentsError } = await (supabase.rpc as any)(
          'get_account_payments', 
          { account_id_param: accountData.id }
        );
          
        if (paymentsError) {
          console.error("Error fetching payments:", paymentsError);
          toast.error("Erro ao carregar pagamentos");
        } else {
          setPayments(paymentsData || []);
        }
      }
    } catch (err) {
      console.error("Error in account data fetch:", err);
      toast.error("Erro inesperado ao carregar dados da conta");
    }
    
    setLoading(false);
  };

  const refreshData = () => {
    fetchAccountData();
  };
  
  useEffect(() => {
    fetchAccountData();
  }, [customerId]);

  return {
    account,
    items,
    payments,
    loading,
    refreshData,
    setAccount,
    setItems,
    setPayments,
    isAccountCleared
  };
};

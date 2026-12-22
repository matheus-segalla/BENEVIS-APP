
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";

type DbAccount = Database["public"]["Tables"]["accounts"]["Row"];
type DbAccountItem = Database["public"]["Tables"]["account_items"]["Row"];
type AccountPaymentRow = Database["public"]["Functions"]["get_account_payments"]["Returns"][number];

export const useAccountData = (customerId: string) => {
  const [account, setAccount] = useState<DbAccount | null>(null);
  const [items, setItems] = useState<DbAccountItem[]>([]);
  const [payments, setPayments] = useState<AccountPaymentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAccountData = useCallback(async () => {
    setLoading(true);

    try {
      const { data: accountData, error: accountError } = await supabase
        .from('accounts')
        .select('*')
        .eq('customer_id', customerId)
        .single();
        
      if (accountError) {
        if (accountError.code === 'PGRST116') {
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
        
        const { data: paymentsData, error: paymentsError } = await supabase.rpc(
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
  }, [customerId]);

  const refreshData = () => {
    fetchAccountData();
  };
  
  useEffect(() => {
    fetchAccountData();
  }, [fetchAccountData]);

  return {
    account,
    items,
    payments,
    loading,
    refreshData,
    setAccount,
    setItems,
    setPayments
  };
};

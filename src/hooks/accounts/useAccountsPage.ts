
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

export const useAccountsPage = () => {
  const { customers, findCustomerById } = useData();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreateAccountDialogOpen, setIsCreateAccountDialogOpen] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      // Check user session before loading accounts
      const { data: sessionData } = await supabase.auth.getSession();
      
      if (!sessionData.session) {
        console.warn("Usuário não autenticado ao tentar carregar contas");
        // Continue loading, but log the warning
      }

      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error loading accounts:", error);
        toast.error("Erro ao carregar contas de clientes");
        return;
      }

      console.log("Contas carregadas:", data);
      setAccounts(data || []);
    } catch (err) {
      console.error("Error in accounts fetch:", err);
      toast.error("Erro inesperado ao carregar contas");
    } finally {
      setLoading(false);
    }
  };

  // New function to update a specific account in the local state
  const updateAccountInList = (accountId: string, newData: any) => {
    setAccounts(prevAccounts => 
      prevAccounts.map(account => 
        account.id === accountId ? { ...account, ...newData } : account
      )
    );
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  // All accounts with customer data
  const accountsWithCustomers = accounts.map(account => {
    const customer = findCustomerById(account.customer_id);
    return {
      ...account,
      customer,
    };
  }).filter(account => account.customer); // Filter out accounts with no customer

  return {
    customers,
    accounts: accountsWithCustomers,
    selectedCustomerId,
    setSelectedCustomerId,
    isCreateAccountDialogOpen,
    setIsCreateAccountDialogOpen,
    loading,
    loadAccounts,
    updateAccountInList
  };
};

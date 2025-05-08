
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
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadAccounts = async () => {
    setLoading(true);
    try {
      // Check user session before loading accounts
      const { data: sessionData } = await supabase.auth.getSession();
      
      if (!sessionData.session) {
        console.warn("Usuário não autenticado ao tentar carregar contas");
        // Continue loading, but log the warning
      }

      // Get accounts with last payment date
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error loading accounts:", error);
        toast.error("Erro ao carregar contas de clientes");
        return;
      }

      if (!data) {
        setAccounts([]);
        return;
      }

      // After getting accounts, fetch payment data for each account
      const accountsWithLastPayment = await Promise.all(data.map(async (account) => {
        // Get payments for this account
        const { data: paymentData, error: paymentError } = await supabase
          .from('account_payments')
          .select('data_pagamento, valor_pago')
          .eq('account_id', account.id)
          .order('data_pagamento', { ascending: false });
        
        // Process payment data
        let lastPaymentDate = null;
        if (paymentData && paymentData.length > 0) {
          lastPaymentDate = new Date(paymentData[0].data_pagamento);
        }

        return {
          ...account,
          lastPaymentDate
        };
      }));

      console.log("Contas carregadas:", accountsWithLastPayment);
      setAccounts(accountsWithLastPayment || []);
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

  const deleteAccount = async (accountId: string) => {
    try {
      setLoading(true);
      
      // Delete account payments directly using type assertion to bypass type checking
      const { error: paymentsError } = await supabase
        .from('account_payments' as any)
        .delete()
        .eq('account_id', accountId);
      
      if (paymentsError) {
        console.error("Error deleting account payments:", paymentsError);
        toast.error("Erro ao excluir pagamentos da conta");
        return false;
      }

      // Delete account items
      const { error: itemsError } = await supabase
        .from('account_items')
        .delete()
        .eq('account_id', accountId);

      if (itemsError) {
        console.error("Error deleting account items:", itemsError);
        toast.error("Erro ao excluir itens da conta");
        return false;
      }

      // Delete the account itself
      const { error } = await supabase
        .from('accounts')
        .delete()
        .eq('id', accountId);

      if (error) {
        console.error("Error deleting account:", error);
        toast.error("Erro ao excluir conta");
        return false;
      }

      // Update local state after deletion
      setAccounts(prevAccounts => prevAccounts.filter(account => account.id !== accountId));
      toast.success("Conta excluída com sucesso");
      return true;

    } catch (err) {
      console.error("Error in account deletion:", err);
      toast.error("Erro inesperado ao excluir conta");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Filter accounts based on search query
  const filteredAccounts = accounts.filter(account => {
    const customer = findCustomerById(account.customer_id);
    if (!customer) return false;
    
    return customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           (account.balance + '').includes(searchQuery);
  });

  // Calculate pagination
  const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage);
  const paginatedAccounts = filteredAccounts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    loadAccounts();
  }, []);

  // All accounts with customer data
  const accountsWithCustomers = paginatedAccounts.map(account => {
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
    updateAccountInList,
    deleteAccount,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages
  };
};

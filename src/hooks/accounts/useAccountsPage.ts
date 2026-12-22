
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { isLocalTestSessionActive } from "@/utils/localTestAuth";
import type { Database } from "@/integrations/supabase/types";

type DbAccount = Database["public"]["Tables"]["accounts"]["Row"];

export const useAccountsPage = () => {
  const { customers, findCustomerById } = useData();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreateAccountDialogOpen, setIsCreateAccountDialogOpen] = useState(false);
  const [accounts, setAccounts] = useState<DbAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadAccounts = async () => {
    if (isLocalTestSessionActive()) {
      setAccounts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // Check user session before loading accounts
      const { data: sessionData } = await supabase.auth.getSession();
      
      if (!sessionData.session) {
        console.warn("Usuário não autenticado ao tentar carregar contas");
        // Continue loading, but log the warning
      }

      // Get accounts with simplified query (no payment data)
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
  const updateAccountInList = (accountId: string, newData: Partial<DbAccount>) => {
    setAccounts(prevAccounts => 
      prevAccounts.map(account => 
        account.id === accountId ? { ...account, ...newData } : account
      )
    );
  };

  const deleteAccount = async (accountId: string) => {
    try {
      setLoading(true);
      
      const { error: paymentsError } = await supabase
        .from('account_payments')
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

  // Filter accounts based on search query and enrich with customer data before pagination
  const allFilteredAccounts = accounts
    .map(account => ({
      ...account,
      customer: findCustomerById(account.customer_id),
    }))
    .filter(account => {
      if (!account.customer) return false;
      return account.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             (account.balance + '').includes(searchQuery);
    });

  // Calculate pagination
  const totalPages = Math.ceil(allFilteredAccounts.length / itemsPerPage);
  const accountsWithCustomers = allFilteredAccounts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    loadAccounts();
  }, []);

  return {
    customers,
    accounts: accountsWithCustomers,
    allAccounts: allFilteredAccounts,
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

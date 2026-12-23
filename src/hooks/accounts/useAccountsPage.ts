
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";
import type { Customer } from "@/types/models";

type DbAccount = Database["public"]["Tables"]["accounts"]["Row"];
type DbAccountWithCustomer = DbAccount & {
  customer?: Customer | null;
};

export const useAccountsPage = () => {
  const { customers, findCustomerById } = useData();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreateAccountDialogOpen, setIsCreateAccountDialogOpen] = useState(false);
  const [accounts, setAccounts] = useState<DbAccountWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const { data, error } = await fetchAllPages<DbAccountWithCustomer>((from, to) =>
        supabase
          .from("accounts")
          .select("*, customer:customers(id, name, phone, address, created_at)")
          .order("created_at", { ascending: false })
          .range(from, to)
      );

      if (error) {
        console.error("Error loading accounts:", error);
        toast.error("Erro ao carregar contas de clientes");
        return;
      }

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

      const { error } = await supabase.rpc("delete_account_atomic", {
        p_account_id: accountId,
      });

      if (error) {
        console.error("Error deleting account:", error);
        toast.error("Erro ao excluir conta", {
          description: error.message,
        });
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

  // Filter accounts based on search query using the Postgres-joined customer (fallback to context)
  const allFilteredAccounts = accounts
    .map(account => ({
      ...account,
      customer: account.customer ?? findCustomerById(account.customer_id),
    }))
    .filter(account => {
      if (!account.customer) return false;
      const query = searchQuery.trim().toLowerCase();
      if (!query) return true;
      return account.customer.name.toLowerCase().includes(query) ||
             String(account.balance).includes(query);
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

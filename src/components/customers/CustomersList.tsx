
import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import { toast } from "sonner";
import StandardPagination from "@/components/shared/StandardPagination";
import MobileCustomersList from "./MobileCustomersList";
import CustomersTable from "./CustomersTable";
import CustomersSearchFilter from "./CustomersSearchFilter";
import DeleteCustomerDialog from "./DeleteCustomerDialog";

const CUSTOMERS_PER_PAGE = 6;

const CustomersList: React.FC<{ onEdit: (id: string) => void, onViewAccount?: (id: string) => void }> = ({ onEdit, onViewAccount }) => {
  const { customers, deleteCustomer } = useData();
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: accountBalances = new Map<string, number>() } = useQuery({
    queryKey: ["accounts-balances-map"],
    queryFn: async () => {
      const { data, error } = await fetchAllPages<{ customer_id: string; balance: number }>((from, to) =>
        supabase.from("accounts").select("customer_id, balance").range(from, to)
      );
      if (error) throw error;
      return new Map(data.map((row) => [row.customer_id, row.balance || 0]));
    },
  });

  const getAccountBalance = (customerId: string) => {
    return accountBalances.get(customerId) || 0;
  };

  const handleDeleteClick = (customerId: string) => {
    setCustomerToDelete(customerId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete) return;

    try {
      await deleteCustomer(customerToDelete);
      toast.success("Cliente excluído com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir cliente:", error);
      toast.error("Erro ao excluir cliente. Verifique os logs para mais detalhes.");
    }

    setIsDeleteDialogOpen(false);
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [customers, searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredCustomers.length / CUSTOMERS_PER_PAGE);
  const paginatedCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * CUSTOMERS_PER_PAGE;
    return filteredCustomers.slice(startIndex, startIndex + CUSTOMERS_PER_PAGE);
  }, [filteredCustomers, currentPage]);

  return (
    <>
      <div className="space-y-4">
        <CustomersSearchFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        <CustomersTable
          customers={paginatedCustomers}
          onEdit={onEdit}
          onDelete={handleDeleteClick}
          getAccountBalance={getAccountBalance}
        />

        <MobileCustomersList
          customers={paginatedCustomers}
          onEdit={onEdit}
          onDelete={handleDeleteClick}
          getAccountBalance={getAccountBalance}
        />

        <StandardPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="mt-4"
        />
      </div>

      <DeleteCustomerDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default CustomersList;

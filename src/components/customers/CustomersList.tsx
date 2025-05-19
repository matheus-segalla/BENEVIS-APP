
import React, { useState, useMemo, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useData } from "@/context/DataContext";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { SearchInput } from "@/components/customers/components/SearchInput";
import { CustomerRowActions } from "@/components/customers/components/CustomerRowActions";
import { CustomerBalanceBadge } from "@/components/customers/components/CustomerBalanceBadge";
import { EmptyCustomerState } from "@/components/customers/components/EmptyCustomerState";
import { CustomerTableLoading } from "@/components/customers/components/CustomerTableLoading";
import { CustomerPagination } from "@/components/customers/components/CustomerPagination";
import { DeleteCustomerDialog } from "@/components/customers/components/DeleteCustomerDialog";

const CUSTOMERS_PER_PAGE = 6;

const CustomersList: React.FC<{ onEdit: (id: string) => void, onViewAccount?: (id: string) => void }> = ({ onEdit, onViewAccount }) => {
  // Extract data from context first to avoid conditional hook usage
  const dataContext = useData();
  const { customers, accounts, deleteCustomer } = dataContext;
  // Safely access loading state, with default value if undefined
  const isLoading = dataContext.isCustomersLoading || false;
  
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [localCustomers, setLocalCustomers] = useState(customers);

  // Update local customers when the main customers array changes
  useEffect(() => {
    setLocalCustomers(customers);
  }, [customers]);

  const getAccountBalance = (customerId: string) => {
    const account = accounts.find(a => a.customerId === customerId);
    return account?.balance || 0;
  };

  const handleDeleteClick = (customerId: string) => {
    setCustomerToDelete(customerId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete) return;

    try {
      setIsDeleting(true);
      await deleteCustomer(customerToDelete);
      
      // Optimistically update the local state
      setLocalCustomers(prev => prev.filter(c => c.id !== customerToDelete));
      
    } catch (error) {
      console.error("Erro ao excluir cliente:", error);
    } finally {
      setIsDeleteDialogOpen(false);
      setIsDeleting(false);
    }
  };

  // Filtered customers based on search term
  const filteredCustomers = useMemo(() => {
    return localCustomers.filter((c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [localCustomers, searchTerm]);

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredCustomers.length / CUSTOMERS_PER_PAGE);
  const paginatedCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * CUSTOMERS_PER_PAGE;
    return filteredCustomers.slice(startIndex, startIndex + CUSTOMERS_PER_PAGE);
  }, [filteredCustomers, currentPage]);

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  return (
    <>
      <div className="space-y-4">
        <SearchInput value={searchTerm} onChange={(value) => setSearchTerm(value)} />

        <div className="rounded-xl border-2 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted">
                <TableHead className="font-semibold text-black">Nome</TableHead>
                <TableHead className="font-semibold text-black">Telefone</TableHead>
                <TableHead className="font-semibold text-black">Endereço</TableHead>
                <TableHead className="font-semibold text-black">Saldo em Conta</TableHead>
                <TableHead className="text-right font-semibold text-black">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && paginatedCustomers.length === 0 ? (
                <CustomerTableLoading />
              ) : paginatedCustomers.length === 0 ? (
                <EmptyCustomerState searchTerm={searchTerm} />
              ) : (
                paginatedCustomers.map((customer) => {
                  const balance = getAccountBalance(customer.id);
                  return (
                    <TableRow key={customer.id} className="hover:bg-muted/50 group">
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell>{customer.phone || "—"}</TableCell>
                      <TableCell>{customer.address || "—"}</TableCell>
                      <TableCell>
                        <CustomerBalanceBadge balance={balance} />
                      </TableCell>
                      <TableCell className="text-right">
                        <CustomerRowActions 
                          onEdit={() => onEdit(customer.id)} 
                          onDelete={() => handleDeleteClick(customer.id)}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <CustomerPagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPreviousPage={handlePreviousPage}
            onNextPage={handleNextPage}
            onPageSelect={setCurrentPage}
          />
        )}
      </div>

      <DeleteCustomerDialog
        isOpen={isDeleteDialogOpen}
        isDeleting={isDeleting}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default CustomersList;

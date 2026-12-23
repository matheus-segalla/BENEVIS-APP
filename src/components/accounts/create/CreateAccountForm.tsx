
import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import CustomerSearchInput from "./CustomerSearchInput";
import CustomerResultsInfo from "./CustomerResultsInfo";
import CustomerListTable from "./CustomerListTable";
import CustomerPagination from "./CustomerPagination";

type CreateAccountFormProps = {
  onSuccess: () => void;
  onClose: () => void;
};

const CreateAccountForm: React.FC<CreateAccountFormProps> = ({ onSuccess, onClose }) => {
  const { customers } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  
  const itemsPerPage = 10;

  const { data: existingAccountCustomerIds = [] } = useQuery<string[]>({
    queryKey: ["accounts-customer-ids"],
    queryFn: async () => {
      const { data, error } = await fetchAllPages<{ customer_id: string }>((from, to) =>
        supabase.from("accounts").select("customer_id").range(from, to)
      );
      if (error) throw error;
      return data.map((row) => row.customer_id);
    },
  });

  const existingCustomerIdSet = new Set(existingAccountCustomerIds);

  // Filter out customers that already have accounts
  const customersWithoutAccounts = customers.filter(
    (customer) => !existingCustomerIdSet.has(customer.id)
  );

  const filteredCustomers = customersWithoutAccounts.filter((customer) =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPageCustomers = filteredCustomers.slice(startIndex, endIndex);

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleCreateAccount = async () => {
    if (!selectedCustomerId) {
      toast.error("Selecione um cliente primeiro");
      return;
    }

    setIsCreating(true);
    setErrorMessage(null);

    try {
      // Verificar a sessão do usuário antes de fazer a inserção
      const { data: sessionData } = await supabase.auth.getSession();
      
      if (!sessionData.session) {
        toast.error("Usuário não está autenticado. Faça login novamente.");
        setIsCreating(false);
        return;
      }
      
      console.log("Criando conta para o cliente ID:", selectedCustomerId);
      
      // Create account with zero balance
      const { data, error } = await supabase
        .from('accounts')
        .insert({
          customer_id: selectedCustomerId,
          balance: 0
        })
        .select();

      if (error) {
        console.error("Error creating account:", error);
        setErrorMessage(`Erro ao criar conta: ${error.message}`);
        toast.error("Erro ao criar conta para o cliente");
        setIsCreating(false);
        return;
      }

      console.log("Conta criada com sucesso:", data);
      toast.success("Conta criada com sucesso");
      onSuccess();
      onClose();
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Erro desconhecido";
      console.error("Error in account creation:", err);
      setErrorMessage(`Exceção ao criar conta: ${errorMsg}`);
      toast.error("Erro inesperado ao criar conta");
    } finally {
      setIsCreating(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header section - fixed */}
      <div className="flex-shrink-0 space-y-4 p-1">
        <CustomerSearchInput
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        <CustomerResultsInfo
          filteredCount={filteredCustomers.length}
          totalWithoutAccounts={customersWithoutAccounts.length}
          startIndex={startIndex}
          endIndex={endIndex}
        />
      </div>

      {/* Table section - scrollable */}
      <div className="flex-1 overflow-hidden flex flex-col min-h-0">
        <div className="rounded-md border flex flex-col flex-1">
          {customersWithoutAccounts.length === 0 ? (
            <CustomerListTable
              customers={[]}
              selectedCustomerId={selectedCustomerId}
              onSelectCustomer={setSelectedCustomerId}
              itemsPerPage={itemsPerPage}
            />
          ) : (
            <>
              <div className="flex-1 overflow-hidden">
                <CustomerListTable
                  customers={currentPageCustomers}
                  selectedCustomerId={selectedCustomerId}
                  onSelectCustomer={setSelectedCustomerId}
                  itemsPerPage={itemsPerPage}
                />
              </div>
              <div className="flex-shrink-0 border-t">
                <CustomerPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Error message */}
      {errorMessage && (
        <div className="flex-shrink-0 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative mt-4">
          <strong>Erro: </strong>{errorMessage}
        </div>
      )}

      {/* Footer with buttons - fixed */}
      <div className="flex-shrink-0 flex justify-end gap-2 pt-4 border-t bg-white">
        <Button variant="outline" onClick={onClose}>Cancelar</Button>
        <Button 
          onClick={handleCreateAccount} 
          disabled={!selectedCustomerId || isCreating}
        >
          {isCreating ? "Criando..." : "Criar Conta"}
        </Button>
      </div>
    </div>
  );
};

export default CreateAccountForm;

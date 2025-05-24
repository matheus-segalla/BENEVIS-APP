
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useData } from "@/context/DataContext";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

type CreateAccountDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

const CreateAccountDialog: React.FC<CreateAccountDialogProps> = ({ open, onClose, onSuccess }) => {
  const { customers, accounts } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter out customers that already have accounts
  const customersWithoutAccounts = customers.filter(
    (customer) => !accounts.some((account) => account.customer_id === customer.id)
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

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  // Create empty rows to fill the table when there are fewer customers than itemsPerPage
  const renderTableRows = () => {
    const rows = [];
    
    // Add actual customer rows
    currentPageCustomers.forEach((customer) => {
      rows.push(
        <TableRow key={customer.id} className={selectedCustomerId === customer.id ? "bg-muted" : ""}>
          <TableCell>{customer.name}</TableCell>
          <TableCell>{customer.phone}</TableCell>
          <TableCell>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedCustomerId(customer.id)}
            >
              Selecionar
            </Button>
          </TableCell>
        </TableRow>
      );
    });

    // Add empty rows to maintain consistent height
    const emptyRowsNeeded = itemsPerPage - currentPageCustomers.length;
    for (let i = 0; i < emptyRowsNeeded; i++) {
      rows.push(
        <TableRow key={`empty-${i}`} className="h-12">
          <TableCell>&nbsp;</TableCell>
          <TableCell>&nbsp;</TableCell>
          <TableCell>&nbsp;</TableCell>
        </TableRow>
      );
    }

    return rows;
  };

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (open) {
      setSearchTerm("");
      setSelectedCustomerId(null);
      setErrorMessage(null);
      setCurrentPage(1);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Criar Nova Conta</DialogTitle>
          <DialogDescription>
            Selecione um cliente para criar uma nova conta.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          <Input
            placeholder="Buscar cliente por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {/* Results info */}
          <div className="text-sm text-gray-600">
            {filteredCustomers.length === 0 ? (
              customersWithoutAccounts.length === 0 
                ? "Todos os clientes já possuem conta"
                : "Nenhum cliente encontrado"
            ) : (
              `Mostrando ${startIndex + 1}-${Math.min(endIndex, filteredCustomers.length)} de ${filteredCustomers.length} clientes`
            )}
          </div>

          {/* Fixed height table container */}
          <div className="rounded-md border flex flex-col h-[480px]">
            <div className="flex-1 overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-white z-10">
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.length === 0 && customersWithoutAccounts.length > 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-4 h-12">
                        Nenhum cliente encontrado
                      </TableCell>
                      {/* Fill remaining rows with empty space */}
                      {Array.from({ length: itemsPerPage - 1 }).map((_, index) => (
                        <TableRow key={`empty-search-${index}`} className="h-12">
                          <TableCell>&nbsp;</TableCell>
                          <TableCell>&nbsp;</TableCell>
                          <TableCell>&nbsp;</TableCell>
                        </TableRow>
                      ))}
                    </TableRow>
                  ) : customersWithoutAccounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-4 h-12">
                        Todos os clientes já possuem conta
                      </TableCell>
                      {/* Fill remaining rows with empty space */}
                      {Array.from({ length: itemsPerPage - 1 }).map((_, index) => (
                        <TableRow key={`empty-all-${index}`} className="h-12">
                          <TableCell>&nbsp;</TableCell>
                          <TableCell>&nbsp;</TableCell>
                          <TableCell>&nbsp;</TableCell>
                        </TableRow>
                      ))}
                    </TableRow>
                  ) : (
                    renderTableRows()
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination - always at the bottom */}
            {totalPages > 1 && (
              <div className="border-t p-4 bg-white">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => handlePageChange(currentPage - 1)}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    
                    {getPageNumbers().map((pageNumber) => (
                      <PaginationItem key={pageNumber}>
                        <PaginationLink
                          onClick={() => handlePageChange(pageNumber)}
                          isActive={currentPage === pageNumber}
                          className="cursor-pointer"
                        >
                          {pageNumber}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => handlePageChange(currentPage + 1)}
                        className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
          
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              <strong>Erro: </strong>{errorMessage}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button 
            onClick={handleCreateAccount} 
            disabled={!selectedCustomerId || isCreating}
          >
            {isCreating ? "Criando..." : "Criar Conta"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAccountDialog;

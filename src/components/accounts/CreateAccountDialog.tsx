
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

  // Filter out customers that already have accounts
  const customersWithoutAccounts = customers.filter(
    (customer) => !accounts.some((account) => account.customer_id === customer.id)
  );

  const filteredCustomers = customersWithoutAccounts.filter((customer) =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (open) {
      setSearchTerm("");
      setSelectedCustomerId(null);
      setErrorMessage(null);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Criar Nova Conta</DialogTitle>
          <DialogDescription>
            Selecione um cliente para criar uma nova conta.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Buscar cliente por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="rounded-md border max-h-72 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Telefone</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-4">
                      {customersWithoutAccounts.length === 0
                        ? "Todos os clientes já possuem conta"
                        : "Nenhum cliente encontrado"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCustomers.map((customer) => (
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
                  ))
                )}
              </TableBody>
            </Table>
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

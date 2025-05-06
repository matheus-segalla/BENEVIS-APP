
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import AccountDetails from "@/components/accounts/AccountDetails";
import CreateAccountDialog from "@/components/accounts/CreateAccountDialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { PlusCircle } from "lucide-react";

const Accounts = () => {
  const { customers, findCustomerById } = useData();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreateAccountDialogOpen, setIsCreateAccountDialogOpen] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      // Verificar a sessão do usuário antes de carregar contas
      const { data: sessionData } = await supabase.auth.getSession();
      
      if (!sessionData.session) {
        console.warn("Usuário não autenticado ao tentar carregar contas");
        // Continue carregando, mas registre o aviso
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

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Contas de Clientes</h1>
          <Button 
            onClick={() => setIsCreateAccountDialogOpen(true)}
          >
            <PlusCircle className="mr-2 h-4 w-4" /> Nova Conta
          </Button>
        </div>

        {selectedCustomerId ? (
          <div>
            <Button
              variant="outline"
              onClick={() => setSelectedCustomerId(null)}
              className="mb-4"
            >
              ← Voltar para lista de contas
            </Button>
            <AccountDetails customerId={selectedCustomerId} />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Contas em Aberto</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="py-4 text-center text-muted-foreground">Carregando contas...</div>
                ) : (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Cliente</TableHead>
                          <TableHead>Saldo</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {accountsWithCustomers.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                              Nenhuma conta encontrada
                            </TableCell>
                          </TableRow>
                        ) : (
                          accountsWithCustomers.map((account) => (
                            <TableRow key={account.id}>
                              <TableCell>{account.customer?.name || "Cliente não encontrado"}</TableCell>
                              <TableCell className={account.balance > 0 ? "text-red-600 font-semibold" : "text-green-600 font-semibold"}>
                                {formatCurrency(account.balance)}
                              </TableCell>
                              <TableCell>
                                {account.balance > 0 ? (
                                  <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                                    Em aberto
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                    Pago
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button 
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedCustomerId(account.customer_id)}
                                >
                                  Detalhes
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informações de Contas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-100 p-4 rounded">
                      <div className="text-sm text-muted-foreground">Total de Contas</div>
                      <div className="text-2xl font-bold">{accounts.length}</div>
                    </div>
                    <div className="bg-gray-100 p-4 rounded">
                      <div className="text-sm text-muted-foreground">Valor Total Devido</div>
                      <div className="text-2xl font-bold text-red-600">
                        {formatCurrency(accounts.reduce((total, account) => total + account.balance, 0))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground space-y-2">
                    <p>
                      As contas representam o histórico de compras de um cliente que foram adicionadas à ficha.
                    </p>
                    <p>
                      Cada cliente pode ter apenas uma conta ativa, e nessa conta serão registrados todos os
                      produtos retirados ao longo do tempo e os pagamentos realizados.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <CreateAccountDialog 
          open={isCreateAccountDialogOpen} 
          onClose={() => setIsCreateAccountDialogOpen(false)}
          onSuccess={loadAccounts}
        />
      </div>
    </Layout>
  );
};

export default Accounts;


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
import { UserPlus } from "lucide-react";

const Accounts = () => {
  const { customers, accounts, fetchAccounts, fetchCustomers } = useData();
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    fetchAccounts();
    fetchCustomers();
  }, []);

  // Customers with balance
  const customersWithBalance = customers.filter((customer) => {
    const account = accounts.find(a => a.customerId === customer.id);
    return account && account.balance > 0;
  });

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Contas de Clientes</h1>
          <Button 
            onClick={() => setIsCreateDialogOpen(true)}
            className="flex items-center gap-2"
          >
            <UserPlus className="h-5 w-5" />
            Nova Conta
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
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Saldo</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {customersWithBalance.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">
                            Nenhuma conta em aberto
                          </TableCell>
                        </TableRow>
                      ) : (
                        customersWithBalance.map((customer) => {
                          const account = accounts.find(a => a.customerId === customer.id);
                          if (!account) return null;
                          
                          return (
                            <TableRow key={customer.id}>
                              <TableCell>{customer.name}</TableCell>
                              <TableCell className="text-red-600 font-semibold">
                                {formatCurrency(account.balance)}
                              </TableCell>
                              <TableCell className="text-right">
                                <Button 
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedCustomerId(customer.id)}
                                >
                                  Detalhes
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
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
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          onAccountCreated={fetchAccounts}
        />
      </div>
    </Layout>
  );
};

export default Accounts;

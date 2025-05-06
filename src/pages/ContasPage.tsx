
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useData } from "@/context/DataContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AccountsList from "@/components/accounts/AccountsList";
import AccountDetailModal from "@/components/accounts/AccountDetailModal";
import { toast } from "@/components/ui/sonner";
import { formatCurrency } from "@/lib/format";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CustomerAccount } from "@/types/models";

const ContasPage = () => {
  const { accounts, customers, findCustomerById } = useData();
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  // Filter accounts with balance > 0
  const activeAccounts = accounts.filter(account => account.balance > 0);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Contas de Clientes</h1>
        </div>

        {selectedAccountId ? (
          <AccountDetailModal
            accountId={selectedAccountId}
            onClose={() => setSelectedAccountId(null)}
          />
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
                      {activeAccounts.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} className="text-center py-4 text-muted-foreground">
                            Nenhuma conta em aberto
                          </TableCell>
                        </TableRow>
                      ) : (
                        activeAccounts.map((account) => {
                          const customer = findCustomerById(account.customerId);
                          if (!customer) return null;
                          
                          return (
                            <TableRow key={account.id}>
                              <TableCell>{customer.name}</TableCell>
                              <TableCell className="text-red-600 font-semibold">
                                {formatCurrency(account.balance)}
                              </TableCell>
                              <TableCell className="text-right">
                                <button
                                  onClick={() => setSelectedAccountId(account.id)}
                                  className="text-blue-600 hover:text-blue-800 underline"
                                >
                                  Ver detalhes
                                </button>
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
                        {formatCurrency(activeAccounts.reduce((total, account) => total + account.balance, 0))}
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
      </div>
    </Layout>
  );
};

export default ContasPage;

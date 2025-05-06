
import React from "react";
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
import { formatCurrency } from "@/lib/format";

type AccountOverviewProps = {
  accounts: any[];
  loading: boolean;
  onSelectAccount: (customerId: string) => void;
};

const AccountOverview = ({ accounts, loading, onSelectAccount }: AccountOverviewProps) => {
  const accountsWithCustomers = accounts.filter(account => account.customer);

  return (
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
                          onClick={() => onSelectAccount(account.customer_id)}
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
  );
};

export default AccountOverview;

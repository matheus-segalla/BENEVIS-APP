
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

type AccountStatisticsProps = {
  accounts: Array<{ balance: number }>;
};

const AccountStatistics = ({ accounts }: AccountStatisticsProps) => {
  const totalDue = accounts.reduce((total, account) => total + account.balance, 0);
  const totalAccounts = accounts.length;
  const pendingAccounts = accounts.filter(account => account.balance > 0).length;
  const paidAccounts = accounts.filter(account => account.balance <= 0).length;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Resumo de Contas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-100 p-4 rounded">
            <div className="text-sm text-muted-foreground">Total de Contas</div>
            <div className="text-2xl font-bold">{totalAccounts}</div>
          </div>
          
          <div className="bg-gray-100 p-4 rounded">
            <div className="text-sm text-muted-foreground">Contas em Aberto</div>
            <div className="text-2xl font-bold">{pendingAccounts}</div>
          </div>
          
          <div className="bg-gray-100 p-4 rounded">
            <div className="text-sm text-muted-foreground">Contas Pagas</div>
            <div className="text-2xl font-bold">{paidAccounts}</div>
          </div>
          
          <div className="bg-gray-100 p-4 rounded">
            <div className="text-sm text-muted-foreground">Valor Total Devido</div>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(totalDue)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AccountStatistics;

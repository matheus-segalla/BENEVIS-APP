
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

type AccountStatisticsProps = {
  accounts: any[];
};

const AccountStatistics = ({ accounts }: AccountStatisticsProps) => {
  const totalDue = accounts.reduce((total, account) => total + account.balance, 0);

  return (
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
                {formatCurrency(totalDue)}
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
  );
};

export default AccountStatistics;

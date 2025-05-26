
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";

type TotalSpentCardProps = {
  totalSpent: number;
  historyRecordsCount: number;
};

const TotalSpentCard: React.FC<TotalSpentCardProps> = ({ totalSpent, historyRecordsCount }) => {
  if (historyRecordsCount === 0) return null;
  
  return (
    <Card className="mb-6">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Total Histórico de Gastos</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-primary">{formatCurrency(totalSpent)}</div>
        <p className="text-sm text-muted-foreground mt-1">
          Total de valor quitado em todas as contas anteriores
        </p>
      </CardContent>
    </Card>
  );
};

export default TotalSpentCard;

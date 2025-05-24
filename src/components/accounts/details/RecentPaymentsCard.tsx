
import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { format } from 'date-fns';
import { Eye, CreditCard } from "lucide-react";

type RecentPaymentsCardProps = {
  payments: any[];
  onViewAll: () => void;
};

const RecentPaymentsCard: React.FC<RecentPaymentsCardProps> = ({
  payments,
  onViewAll,
}) => {
  const recentPayments = payments.slice(0, 3);

  if (payments.length === 0) {
    return (
      <div className="bg-card rounded-lg border p-4">
        <h4 className="text-md font-medium mb-3 text-muted-foreground flex items-center gap-2">
          <CreditCard className="h-4 w-4" />
          Pagamentos Recentes
        </h4>
        <p className="text-sm text-muted-foreground text-center py-4">
          Nenhum pagamento registrado
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-md font-medium text-muted-foreground flex items-center gap-2">
          <CreditCard className="h-4 w-4" />
          Pagamentos Recentes
        </h4>
        <Button
          variant="outline"
          size="sm"
          onClick={onViewAll}
          className="flex items-center gap-1"
        >
          <Eye className="h-4 w-4" />
          Ver todos ({payments.length})
        </Button>
      </div>
      
      <div className="space-y-2">
        {recentPayments.map((payment) => (
          <div
            key={payment.id}
            className="flex justify-between items-center py-2 px-3 bg-muted/50 rounded border text-sm"
          >
            <span className="text-muted-foreground">
              {format(new Date(payment.data_pagamento), 'dd/MM/yyyy')}
            </span>
            <span className="font-medium text-green-600">
              {formatCurrency(payment.valor_pago)}
            </span>
          </div>
        ))}
      </div>
      
      {payments.length > 3 && (
        <div className="mt-3 pt-3 border-t">
          <p className="text-xs text-muted-foreground text-center">
            Mostrando {recentPayments.length} de {payments.length} pagamentos
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentPaymentsCard;

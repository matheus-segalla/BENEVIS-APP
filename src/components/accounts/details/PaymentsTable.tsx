
import React from "react";
import { format } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";

type PaymentsTableProps = {
  payments: any[];
};

const PaymentsTable: React.FC<PaymentsTableProps> = ({ payments }) => {
  if (payments.length === 0) {
    return <p className="text-muted-foreground">Nenhum pagamento registrado</p>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Valor</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>{format(new Date(payment.data_pagamento), 'dd/MM/yyyy HH:mm')}</TableCell>
              <TableCell className="font-medium text-green-600">{formatCurrency(payment.valor_pago)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default PaymentsTable;


import React from "react";
import { format } from "date-fns";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";

type PaymentHistoryDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  payments: any[];
  customerName: string;
};

const PaymentHistoryDialog = ({ 
  isOpen, 
  onOpenChange, 
  payments,
  customerName 
}: PaymentHistoryDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Histórico de Pagamentos - {customerName}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto mt-4">
          {payments.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhum pagamento registrado para este cliente.
            </p>
          ) : (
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
                    <TableCell className="font-medium text-green-600">
                      {formatCurrency(payment.valor_pago)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentHistoryDialog;

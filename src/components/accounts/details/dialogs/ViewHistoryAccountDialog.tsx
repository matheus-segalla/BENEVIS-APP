
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { Printer, Trash2, X } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';

type ViewHistoryAccountDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  record: any;
  onPrint: (record: any) => void;
  onDelete: (recordId: string) => void;
};

const ViewHistoryAccountDialog: React.FC<ViewHistoryAccountDialogProps> = ({
  isOpen,
  onOpenChange,
  record,
  onPrint,
  onDelete,
}) => {
  if (!record) return null;

  // Combine items and payments into a unified timeline
  const createTimeline = () => {
    const timeline: any[] = [];

    // Add items (products/services)
    if (record.items) {
      record.items.forEach((item: any) => {
        timeline.push({
          ...item,
          type: 'item',
          date: new Date(item.created_at),
          transactionType: item.type || 'debit',
          description: item.description,
          amount: item.amount,
          details: item.product_id && item.quantity ? 
            `${item.quantity} ${item.quantity > 1 ? 'unidades' : 'unidade'} x ${formatCurrency(item.unit_price)}` : 
            null,
          withdrawnBy: item.retirada_por
        });
      });
    }

    // Add payments
    if (record.payments) {
      record.payments.forEach((payment: any) => {
        timeline.push({
          ...payment,
          type: 'payment',
          date: new Date(payment.data_pagamento || payment.date),
          transactionType: 'credit',
          description: 'Pagamento recebido',
          amount: payment.valor_pago || payment.amount,
          details: null,
          withdrawnBy: null
        });
      });
    }

    // Sort by date (ascending - oldest first)
    return timeline.sort((a, b) => a.date.getTime() - b.date.getTime());
  };

  const timeline = createTimeline();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90dvh] overflow-hidden flex flex-col p-4 sm:p-6 [&>button]:hidden">
        <DialogHeader className="flex-shrink-0 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <DialogTitle className="text-base sm:text-xl leading-snug">
              Conta Quitada - {format(new Date(record.cleared_at), 'dd/MM/yyyy')} às {format(new Date(record.cleared_at), 'HH:mm')}
            </DialogTitle>
            <div className="flex items-center gap-2 shrink-0">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onPrint(record)}
              >
                <Printer className="h-4 w-4 mr-1" />
                Imprimir
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onDelete(record.id)}
              >
                <Trash2 className="h-4 w-4 mr-1 text-destructive" />
                Deletar
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => onOpenChange(false)}
                aria-label="Fechar"
                className="h-10 w-10"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 mt-3">
            <div className="bg-muted/40 p-3 rounded-lg">
              <div className="text-xs sm:text-sm text-muted-foreground">Total da Conta</div>
              <div className="text-base sm:text-lg font-bold tabular-nums">{formatCurrency(record.total_paid + record.balance_before)}</div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg border border-green-200">
              <div className="text-xs sm:text-sm text-green-700">Total Pago</div>
              <div className="text-base sm:text-lg font-bold text-green-600 tabular-nums">{formatCurrency(record.total_paid)}</div>
            </div>
            <div className="bg-red-50 p-3 rounded-lg border border-red-200">
              <div className="text-xs sm:text-sm text-red-700">Valor Quitado</div>
              <div className="text-base sm:text-lg font-bold text-red-600 tabular-nums">{formatCurrency(record.balance_before)}</div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto">
          <div className="space-y-4 p-1">
            <h3 className="text-lg font-semibold">Movimentações da Conta</h3>
            
            {timeline.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhuma movimentação registrada</p>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data/Hora</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead>Detalhes</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Quem retirou</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timeline.map((transaction, index) => (
                      <TableRow key={`${transaction.type}-${index}`} className="hover:bg-muted/50">
                        <TableCell className="text-sm">
                          <div>
                            <div>{format(transaction.date, 'dd/MM/yyyy')}</div>
                            <div className="text-xs text-muted-foreground">{format(transaction.date, 'HH:mm')}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={transaction.transactionType === 'debit' ? "destructive" : "secondary"}
                            className={transaction.transactionType === 'debit' ? "text-xs" : "text-xs bg-green-100 text-green-800 hover:bg-green-100"}
                          >
                            {transaction.transactionType === 'debit' ? 'Débito' : 'Crédito'}
                          </Badge>
                        </TableCell>
                        <TableCell>{transaction.description}</TableCell>
                        <TableCell>
                          {transaction.details && (
                            <span className="text-sm text-muted-foreground">{transaction.details}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={transaction.transactionType === 'debit' ? "destructive" : "secondary"}
                            className={transaction.transactionType === 'debit' ? "font-medium tabular-nums whitespace-nowrap" : "font-medium tabular-nums whitespace-nowrap bg-green-100 text-green-800 hover:bg-green-100"}
                          >
                            {transaction.transactionType === 'debit' ? '+' : '-'} {formatCurrency(transaction.amount)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {transaction.withdrawnBy || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewHistoryAccountDialog;

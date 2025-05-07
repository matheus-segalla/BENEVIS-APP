
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type AccountHistoryItemProps = {
  record: any;
  onDeleteClick: (historyId: string) => void;
};

const AccountHistoryItem: React.FC<AccountHistoryItemProps> = ({ 
  record, 
  onDeleteClick 
}) => {
  return (
    <Card className="mb-6">
      <CardHeader className="bg-muted/30">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">
            Quitação em {format(new Date(record.cleared_at), "dd/MM/yyyy HH:mm")}
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="text-md font-semibold">
              Valor quitado: <span className="text-red-600">{formatCurrency(record.balance_before)}</span>
            </div>
            <Button 
              variant="outline" 
              size="icon"
              className="h-8 w-8"
              onClick={() => onDeleteClick(record.id)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Produtos/Serviços</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {record.items.filter((item: any) => item.type === 'debit').map((item: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell>{item.quantity || "-"}</TableCell>
                    <TableCell>{item.unit_price ? formatCurrency(item.unit_price) : "-"}</TableCell>
                    <TableCell className="font-medium text-red-600">
                      {formatCurrency(item.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          <div>
            <h3 className="font-medium mb-2">Pagamentos Realizados</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {record.payments.map((payment: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell>
                      {payment.data_pagamento 
                        ? format(new Date(payment.data_pagamento), "dd/MM/yyyy") 
                        : format(new Date(payment.date), "dd/MM/yyyy")}
                    </TableCell>
                    <TableCell className="font-medium text-green-600">
                      {formatCurrency(payment.valor_pago || payment.amount)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          <div className="text-right font-bold text-lg">
            Total Pago: {formatCurrency(record.total_paid)} (Total: {formatCurrency(record.total_paid + record.balance_before)})
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AccountHistoryItem;

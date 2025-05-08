
import React, { useRef } from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Trash2, Printer } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { handleHistoryPrint } from "./handleHistoryPrint";
import PrintableHistoryItem from "./PrintableHistoryItem";

type AccountHistoryItemProps = {
  record: any;
  onDeleteClick: (historyId: string) => void;
};

const AccountHistoryItem: React.FC<AccountHistoryItemProps> = ({ 
  record, 
  onDeleteClick 
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  
  const handlePrint = (e: React.MouseEvent) => {
    e.stopPropagation();
    console.log("Iniciando impressão de histórico");
    handleHistoryPrint(printRef);
  };
  
  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-end space-x-2">
        <Button 
          variant="outline" 
          size="sm"
          className="h-8 w-8"
          onClick={handlePrint}
        >
          <Printer className="h-4 w-4" />
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          className="h-8 w-8"
          onClick={(e) => {
            e.stopPropagation();
            onDeleteClick(record.id);
          }}
        >
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      </div>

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
      
      {/* Hidden printable content */}
      <div className="hidden">
        <div ref={printRef}>
          <PrintableHistoryItem record={record} />
        </div>
      </div>
    </div>
  );
};

export default AccountHistoryItem;

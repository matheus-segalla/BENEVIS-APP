
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { Eye, Edit, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import type { Receipt } from "@/types/receipts";

type ReceiptsTableProps = {
  receipts: Receipt[];
  onView: (receipt: Receipt) => void;
  onEdit: (receipt: Receipt) => void;
  onDelete: (receipt: Receipt) => void;
};

const ReceiptsTable: React.FC<ReceiptsTableProps> = ({
  receipts,
  onView,
  onEdit,
  onDelete,
}) => {
  if (!receipts || receipts.length === 0) {
    return (
      <Card className="text-center py-10 border border-dashed bg-muted/20">
        <p className="text-muted-foreground">Nenhum recibo encontrado</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-receipt-100 hover:shadow-md transition-all duration-200">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-receipt-50">
            <TableRow className="hover:bg-receipt-50/90">
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Total</TableHead>
              <TableHead className="w-[140px] text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receipts.map((receipt) => (
              <TableRow 
                key={receipt.id} 
                className="hover:bg-receipt-50/50 transition-colors group"
              >
                <TableCell className="font-medium text-receipt-900">
                  {format(receipt.receipt_date, "dd/MM/yyyy")}
                </TableCell>
                <TableCell>
                  {receipt.client_name || <span className="text-muted-foreground italic">Sem cliente</span>}
                </TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(receipt.total)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onView(receipt)}
                      className="h-8 w-8 text-receipt-700 hover:text-receipt-800 hover:bg-receipt-100"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(receipt)}
                      className="h-8 w-8 text-receipt-700 hover:text-receipt-800 hover:bg-receipt-100"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(receipt)}
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};

export default ReceiptsTable;

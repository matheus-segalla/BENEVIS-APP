
import React from "react";
import { format } from "date-fns";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import type { Receipt } from "@/types/receipts";
import { formatCurrency } from "@/lib/format";

type ReceiptsTableRowProps = {
  receipt: Receipt;
  onViewReceipt: (receipt: Receipt) => void;
  onEditReceipt: (receipt: Receipt) => void;
  onDeleteReceipt: (receipt: Receipt) => void;
  isProcessingAction: boolean;
};

const ReceiptsTableRow: React.FC<ReceiptsTableRowProps> = ({
  receipt,
  onViewReceipt,
  onEditReceipt,
  onDeleteReceipt,
  isProcessingAction
}) => {
  const formatDate = (dateValue: Date | string) => {
    if (dateValue instanceof Date) {
      return format(dateValue, 'dd/MM/yyyy');
    } else if (typeof dateValue === 'string') {
      return format(new Date(dateValue), 'dd/MM/yyyy');
    }
    return 'Data desconhecida';
  };

  return (
    <TableRow className="hover:bg-receipt-50/50 group">
      <TableCell>
        {receipt.client_name || <span className="text-muted-foreground italic">Sem cliente</span>}
      </TableCell>
      <TableCell>
        {receipt.receipt_date ? formatDate(receipt.receipt_date) : 'Data desconhecida'}
      </TableCell>
      <TableCell className="font-medium">{formatCurrency(receipt.total)}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewReceipt(receipt)}
            disabled={isProcessingAction}
            className="hover:text-receipt-700 hover:border-receipt-300"
          >
            <Eye size={14} className="mr-1" />
            Visualizar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEditReceipt(receipt)}
            disabled={isProcessingAction}
            className="hover:text-receipt-700 hover:border-receipt-300"
          >
            <Pencil size={14} className="mr-1" />
            Editar
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDeleteReceipt(receipt)}
            disabled={isProcessingAction}
          >
            <Trash2 size={14} className="mr-1" />
            Excluir
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default ReceiptsTableRow;

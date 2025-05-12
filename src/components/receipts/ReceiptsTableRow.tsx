
import React from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/types/receipts";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type ReceiptsTableRowProps = {
  receipt: Receipt;
  onView: (receipt: Receipt) => void;
  onEdit: (receipt: Receipt) => void;
  onDelete: (id: string) => void;
  isProcessingAction?: boolean;
};

const ReceiptsTableRow: React.FC<ReceiptsTableRowProps> = ({
  receipt,
  onView,
  onEdit,
  onDelete,
  isProcessingAction = false,
}) => {
  return (
    <TableRow>
      <TableCell className="font-medium">
        {receipt.client_name || <span className="text-gray-400 italic">Cliente não informado</span>}
      </TableCell>
      <TableCell>
        {format(new Date(receipt.receipt_date), "dd/MM/yyyy", { locale: ptBR })}
      </TableCell>
      <TableCell>{formatCurrency(receipt.total)}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => onView(receipt)}
                disabled={isProcessingAction}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Visualizar</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => onEdit(receipt)}
                disabled={isProcessingAction}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Editar</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive-foreground hover:bg-destructive hover:border-destructive"
                onClick={() => onDelete(receipt.id)}
                disabled={isProcessingAction}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Excluir</TooltipContent>
          </Tooltip>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default ReceiptsTableRow;

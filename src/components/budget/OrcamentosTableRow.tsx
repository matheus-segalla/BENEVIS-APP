
import React from "react";
import { format } from "date-fns";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, FileText } from "lucide-react";
import type { Budget } from "@/types/budget";
import { formatCurrency } from "@/lib/format";

type OrcamentosTableRowProps = {
  budget: Budget;
  onViewBudget: (budget: Budget) => void;
  onEditBudget: (budget: Budget) => void;
  onDeleteBudget: (budgetId: string) => void;
  isProcessingAction: boolean;
};

const OrcamentosTableRow: React.FC<OrcamentosTableRowProps> = ({
  budget,
  onViewBudget,
  onEditBudget,
  onDeleteBudget,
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
    <TableRow>
      <TableCell>
        <div className="flex items-center">
          {budget.customer_name}
          {budget.observations && (
            <div className="ml-2 text-gray-500 flex items-center" title="Tem observações">
              <FileText className="h-4 w-4" />
            </div>
          )}
        </div>
      </TableCell>
      <TableCell>
        {budget.order_date ? formatDate(budget.order_date) : 'Data desconhecida'}
      </TableCell>
      <TableCell>
        {budget.validity_date ? formatDate(budget.validity_date) : 'Data desconhecida'}
      </TableCell>
      <TableCell>{formatCurrency(budget.total)}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 rounded-md border border-gray-200"
            onClick={() => onViewBudget(budget)}
            disabled={isProcessingAction}
          >
            <Eye className="h-4 w-4 mr-1" />
            Visualizar
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 rounded-md border border-gray-200"
            onClick={() => onEditBudget(budget)}
            disabled={isProcessingAction}
          >
            Editar
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="h-8 px-3 rounded-md"
            onClick={() => budget.id && onDeleteBudget(budget.id)}
            disabled={isProcessingAction}
          >
            Excluir
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default OrcamentosTableRow;

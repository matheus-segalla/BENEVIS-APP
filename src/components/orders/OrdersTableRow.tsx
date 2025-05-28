
import React from "react";
import { format } from "date-fns";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { FileText, Eye, Pencil, Trash2 } from "lucide-react";
import type { Order } from "@/types/orders";

type OrdersTableRowProps = {
  order: Order;
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  isProcessingAction: boolean;
};

const OrdersTableRow: React.FC<OrdersTableRowProps> = ({
  order,
  onViewOrder,
  onEditOrder,
  onDeleteOrder,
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

  const formatSellerName = (seller: string | null) => {
    if (!seller) return "Não informado";
    return seller.charAt(0).toUpperCase() + seller.slice(1);
  };

  return (
    <TableRow className="hover:bg-muted/50 group">
      <TableCell>
        <div className="flex items-center">
          {order.customer?.name ?? "Cliente não encontrado"}
          {order.observation && (
            <div className="ml-2 text-gray-500 flex items-center" title="Tem observações">
              <FileText className="h-4 w-4" />
            </div>
          )}
        </div>
      </TableCell>
      <TableCell>
        {order.order_date ? formatDate(order.order_date) : 'Data desconhecida'}
      </TableCell>
      <TableCell className="font-medium">R$ {Number(order.total).toFixed(2)}</TableCell>
      <TableCell>{formatSellerName(order.seller)}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewOrder(order)}
            disabled={isProcessingAction}
          >
            <Eye size={14} className="mr-1" />
            Visualizar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEditOrder(order)}
            disabled={isProcessingAction}
          >
            <Pencil size={14} className="mr-1" />
            Editar
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => order.id && onDeleteOrder(order.id)}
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

export default OrdersTableRow;

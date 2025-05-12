
import React from "react";
import { format } from "date-fns";
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Order } from "@/types/orders";

type OrdersTableRowProps = {
  order: Order;
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  isProcessingAction: boolean;
};

export default function OrdersTableRow({
  order,
  onViewOrder,
  onEditOrder,
  onDeleteOrder,
  isProcessingAction,
}: OrdersTableRowProps) {
  const formattedDate =
    order.order_date instanceof Date
      ? format(order.order_date, "dd/MM/yy")
      : format(new Date(order.order_date), "dd/MM/yy");

  const isReceipt = order.isReceipt || false;
  
  // Função para exibir o vendedor como texto
  const getSellerName = (seller: string | null | undefined): string => {
    if (!seller || seller === 'none') return '-';
    return seller.charAt(0).toUpperCase() + seller.slice(1);
  };

  return (
    <TableRow className="border-b border-gray-100 hover:bg-gray-50">
      <TableCell className="py-2.5 font-medium">
        {order.id.substring(0, 8)}
      </TableCell>
      <TableCell className="py-2.5">
        <Badge
          variant={isReceipt ? "outline" : "default"}
          className={`${
            isReceipt
              ? "border-amber-500 text-amber-700 bg-amber-50"
              : "border-blue-500 text-blue-700 bg-blue-50"
          }`}
        >
          {isReceipt ? "RECIBO" : "PEDIDO"}
        </Badge>
      </TableCell>
      <TableCell className="py-2.5">
        {order.customer?.name || <span className="text-gray-400 italic">-</span>}
      </TableCell>
      <TableCell className="py-2.5">{formattedDate}</TableCell>
      <TableCell className="py-2.5">
        R$ {Number(order.total).toFixed(2)}
      </TableCell>
      <TableCell className="py-2.5">
        {getSellerName(order.seller)}
      </TableCell>
      <TableCell className="py-2.5">
        <div className="flex justify-end gap-1.5">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onViewOrder(order)}
                >
                  <Eye className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Visualizar</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onEditOrder(order)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Editar</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 hover:bg-red-50 hover:text-red-600"
                  onClick={() => onDeleteOrder(order.id)}
                  disabled={isProcessingAction}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Excluir</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </TableCell>
    </TableRow>
  );
}

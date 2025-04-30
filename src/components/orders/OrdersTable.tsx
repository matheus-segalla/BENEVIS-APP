
import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Eye } from "lucide-react";
import { format } from "date-fns";
import type { Order } from "@/types/orders";

type OrdersTableProps = {
  orders: Order[];
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  isProcessingAction: boolean;
};

export default function OrdersTable({
  orders,
  onViewOrder,
  onEditOrder,
  onDeleteOrder,
  isProcessingAction
}: OrdersTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Cliente</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                Nenhum pedido encontrado
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  {order.customer?.name ?? "Cliente não encontrado"}
                </TableCell>

                <TableCell>
                  {order.order_date && typeof order.order_date === 'string'
                    ? format(new Date(order.order_date), 'dd/MM/yyyy')
                    : order.order_date instanceof Date
                      ? format(order.order_date, 'dd/MM/yyyy')
                      : 'Data desconhecida'}
                </TableCell>
                <TableCell>R$ {Number(order.total).toFixed(2)}</TableCell>
                <TableCell className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewOrder(order)}
                    disabled={isProcessingAction}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEditOrder(order)}
                    disabled={isProcessingAction}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => order.id && onDeleteOrder(order.id)}
                    disabled={isProcessingAction}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}


import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { Order } from "@/types/orders";

type OrdersTableProps = {
  orders: Order[];
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  isProcessingAction: boolean;
  title?: string;
};

export default function OrdersTable({
  orders,
  onViewOrder,
  onEditOrder,
  onDeleteOrder,
  isProcessingAction,
  title
}: OrdersTableProps) {
  return (
    <div className="rounded-md border">
      {title && (
        <div className="bg-muted/40 px-4 py-2 border-b">
          <h3 className="text-sm font-semibold">{title}</h3>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-100">
            <TableHead className="font-semibold text-black">Cliente</TableHead>
            <TableHead className="font-semibold text-black">Data</TableHead>
            <TableHead className="font-semibold text-black">Total</TableHead>
            <TableHead className="text-right font-semibold text-black">Ações</TableHead>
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
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 rounded-md border border-gray-200"
                      onClick={() => onViewOrder(order)}
                      disabled={isProcessingAction}
                    >
                      Visualizar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 rounded-md border border-gray-200"
                      onClick={() => onEditOrder(order)}
                      disabled={isProcessingAction}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="h-8 px-3 rounded-md"
                      onClick={() => order.id && onDeleteOrder(order.id)}
                      disabled={isProcessingAction}
                    >
                      Excluir
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

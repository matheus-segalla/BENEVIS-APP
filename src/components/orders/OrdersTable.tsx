
import React from "react";
import { Table, TableBody } from "@/components/ui/table";
import OrdersTableHeader from "./OrdersTableHeader";
import OrdersTableRow from "./OrdersTableRow";
import OrdersTableEmpty from "./OrdersTableEmpty";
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
    <div className="rounded-xl border-2 overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
      {title && (
        <div className="bg-muted/40 px-4 py-2 border-b">
          <h3 className="text-sm font-semibold">{title}</h3>
        </div>
      )}
      <Table>
        <OrdersTableHeader />
        <TableBody>
          {orders.length === 0 ? (
            <OrdersTableEmpty />
          ) : (
            orders.map((order) => (
              <OrdersTableRow
                key={order.id}
                order={order}
                onViewOrder={onViewOrder}
                onEditOrder={onEditOrder}
                onDeleteOrder={onDeleteOrder}
                isProcessingAction={isProcessingAction}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

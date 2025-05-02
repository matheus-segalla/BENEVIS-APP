
import React from "react";
import OrdersTable from "@/components/orders/OrdersTable";
import type { Order } from "@/types/orders";

type OrdersContentProps = {
  activePeriod: 'today' | 'recent' | 'all';
  todayOrders: Order[];
  recentOrders: Order[];
  allOrders: Order[];
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  isProcessingAction: boolean;
};

const OrdersContent = ({ 
  activePeriod,
  todayOrders,
  recentOrders,
  allOrders,
  onViewOrder,
  onEditOrder,
  onDeleteOrder,
  isProcessingAction
}: OrdersContentProps) => {
  return (
    <div className="space-y-6">
      {activePeriod === 'today' && (
        <OrdersTable 
          orders={todayOrders}
          onViewOrder={onViewOrder}
          onEditOrder={onEditOrder}
          onDeleteOrder={onDeleteOrder}
          isProcessingAction={isProcessingAction}
          title="Pedidos de Hoje"
        />
      )}
      
      {activePeriod === 'recent' && (
        <OrdersTable 
          orders={recentOrders}
          onViewOrder={onViewOrder}
          onEditOrder={onEditOrder}
          onDeleteOrder={onDeleteOrder}
          isProcessingAction={isProcessingAction}
          title="Pedidos dos Últimos 3 Dias"
        />
      )}
      
      {activePeriod === 'all' && (
        <OrdersTable 
          orders={allOrders}
          onViewOrder={onViewOrder}
          onEditOrder={onEditOrder}
          onDeleteOrder={onDeleteOrder}
          isProcessingAction={isProcessingAction}
          title="Histórico Completo de Pedidos"
        />
      )}
    </div>
  );
};

export default OrdersContent;

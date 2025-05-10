
import React, { useState, useMemo } from "react";
import OrdersTable from "@/components/orders/OrdersTable";
import type { Order } from "@/types/orders";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const ORDERS_PER_PAGE = 6; // Setting 6 orders per page

type OrdersContentProps = {
  activePeriod: 'today' | 'weekly' | 'all';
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
  const [currentPage, setCurrentPage] = useState(1);
  
  // Pagination for all orders
  const totalPages = Math.ceil(allOrders.length / ORDERS_PER_PAGE);
  const paginatedAllOrders = useMemo(() => {
    if (activePeriod !== 'all') return allOrders;
    
    const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;
    return allOrders.slice(startIndex, startIndex + ORDERS_PER_PAGE);
  }, [allOrders, currentPage, activePeriod]);
  
  // Reset to first page when switching to "all" view
  React.useEffect(() => {
    if (activePeriod === 'all') {
      setCurrentPage(1);
    }
  }, [activePeriod]);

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
      
      {activePeriod === 'weekly' && (
        <OrdersTable 
          orders={recentOrders}
          onViewOrder={onViewOrder}
          onEditOrder={onEditOrder}
          onDeleteOrder={onDeleteOrder}
          isProcessingAction={isProcessingAction}
          title="Pedidos da Semana"
        />
      )}
      
      {activePeriod === 'all' && (
        <>
          <OrdersTable 
            orders={paginatedAllOrders}
            onViewOrder={onViewOrder}
            onEditOrder={onEditOrder}
            onDeleteOrder={onDeleteOrder}
            isProcessingAction={isProcessingAction}
            title="Histórico Completo de Pedidos"
          />
          
          {/* Pagination controls for "all" orders view */}
          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"} 
                  />
                </PaginationItem>
                
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum = i + 1;
                  
                  // Se houver muitas páginas, mostrar apenas algumas
                  if (totalPages > 5) {
                    if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                  }
                  
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        onClick={() => setCurrentPage(pageNum)}
                        isActive={currentPage === pageNum}
                        className="cursor-pointer"
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                
                <PaginationItem>
                  <PaginationNext 
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} 
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
};

export default OrdersContent;


import React, { useState, useMemo } from "react";
import OrdersTable from "@/components/orders/OrdersTable";
import MobileOrdersList from "@/components/orders/MobileOrdersList";
import type { Order } from "@/types/orders";
import { useIsMobile } from "@/hooks/use-mobile";
import { StandardPeriod } from "@/components/shared/StandardPeriodFilter";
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
  activePeriod: StandardPeriod;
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
  const isMobile = useIsMobile();
  const [currentPage, setCurrentPage] = useState(1);
  const [weeklyCurrentPage, setWeeklyCurrentPage] = useState(1);
  
  // Pagination for all orders
  const totalPages = Math.ceil(allOrders.length / ORDERS_PER_PAGE);
  const paginatedAllOrders = useMemo(() => {
    if (activePeriod !== 'all') return allOrders;
    
    const startIndex = (currentPage - 1) * ORDERS_PER_PAGE;
    return allOrders.slice(startIndex, startIndex + ORDERS_PER_PAGE);
  }, [allOrders, currentPage, activePeriod]);
  
  // Pagination for weekly orders
  const weeklyTotalPages = Math.ceil(recentOrders.length / ORDERS_PER_PAGE);
  const paginatedWeeklyOrders = useMemo(() => {
    if (activePeriod !== 'week') return recentOrders;
    
    const startIndex = (weeklyCurrentPage - 1) * ORDERS_PER_PAGE;
    return recentOrders.slice(startIndex, startIndex + ORDERS_PER_PAGE);
  }, [recentOrders, weeklyCurrentPage, activePeriod]);
  
  // Reset to first page when switching views
  React.useEffect(() => {
    if (activePeriod === 'all') {
      setCurrentPage(1);
    } else if (activePeriod === 'week') {
      setWeeklyCurrentPage(1);
    }
  }, [activePeriod]);

  const renderPagination = (totalPages: number, currentPage: number, setPage: (page: number) => void) => {
    if (totalPages <= 1) return null;
    
    return (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious 
              onClick={() => setPage(Math.max(1, currentPage - 1))}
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
                  onClick={() => setPage(pageNum)}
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
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} 
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    );
  };

  const OrderComponent = isMobile ? MobileOrdersList : OrdersTable;

  return (
    <div className="space-y-6">
      {activePeriod === 'day' && (
        <OrderComponent 
          orders={todayOrders}
          onViewOrder={onViewOrder}
          onEditOrder={onEditOrder}
          onDeleteOrder={onDeleteOrder}
          isProcessingAction={isProcessingAction}
          title="Pedidos de Hoje"
        />
      )}
      
      {activePeriod === 'week' && (
        <>
          <OrderComponent 
            orders={paginatedWeeklyOrders}
            onViewOrder={onViewOrder}
            onEditOrder={onEditOrder}
            onDeleteOrder={onDeleteOrder}
            isProcessingAction={isProcessingAction}
            title="Pedidos da Semana"
          />
          
          {/* Pagination controls for weekly orders view */}
          {renderPagination(weeklyTotalPages, weeklyCurrentPage, setWeeklyCurrentPage)}
        </>
      )}

      {activePeriod === 'month' && (
        <OrderComponent 
          orders={allOrders}
          onViewOrder={onViewOrder}
          onEditOrder={onEditOrder}
          onDeleteOrder={onDeleteOrder}
          isProcessingAction={isProcessingAction}
          title="Pedidos do Mês"
        />
      )}
      
      {activePeriod === 'all' && (
        <>
          <OrderComponent 
            orders={paginatedAllOrders}
            onViewOrder={onViewOrder}
            onEditOrder={onEditOrder}
            onDeleteOrder={onDeleteOrder}
            isProcessingAction={isProcessingAction}
            title="Histórico Completo de Pedidos"
          />
          
          {/* Pagination controls for "all" orders view */}
          {renderPagination(totalPages, currentPage, setCurrentPage)}
        </>
      )}
    </div>
  );
};

export default OrdersContent;

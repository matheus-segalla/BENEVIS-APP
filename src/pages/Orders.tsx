
import React from "react";
import ModernLayout from "@/components/ModernLayout";
import { useOrdersPage } from "@/hooks/orders/useOrdersPage";
import OrdersFilters from "@/components/orders/OrdersFilters";
import OrdersContent from "@/components/orders/OrdersContent";
import OrdersDialogs from "@/components/orders/OrdersDialogs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FileText } from "lucide-react";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";
import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { useIsMobile } from "@/hooks/use-mobile";

const Orders = () => {
  const {
    isCreateOrderDialogOpen,
    setIsCreateOrderDialogOpen,
    editingOrder,
    setEditingOrder,
    searchTerm,
    setSearchTerm,
    selectedPeriod: activePeriod,
    handlePeriodChange,
    orders,
    isViewOrderDialogOpen,
    setIsViewOrderDialogOpen,
    viewingOrder,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isLoading,
    isProcessingAction,
    selectedDate,
    setSelectedDate,
    handleEditOrder,
    handleViewOrder,
    handleDeleteOrder,
    handleConfirmDelete,
    handleCloseDialog,
    isEditOrderDialogOpen,
    setIsEditOrderDialogOpen,
    loadOrders
  } = useOrdersPage();

  const isMobile = useIsMobile();

  const handleCreateNew = () => {
    setEditingOrder(undefined);
    setIsCreateOrderDialogOpen(true);
  };

  const handleRefresh = async () => {
    await loadOrders(true);
  };

  // Filter orders based on the current period
  const todayOrders = orders;
  const recentOrders = orders;
  const allOrders = orders;

  return (
    <ModernLayout>
      <TooltipProvider>
        <div className="space-y-6">
          <ColoredPageHeader
            title="Pedidos"
            description="Gerencie todos os pedidos de vendas da empresa"
            icon={FileText}
            theme="orders"
            onCreateNew={!isMobile ? handleCreateNew : undefined}
            createButtonText="Novo Pedido"
            isProcessingAction={isProcessingAction}
          />

          <OrdersFilters
            activePeriod={activePeriod}
            onPeriodChange={handlePeriodChange}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />

          <PullToRefresh onRefresh={handleRefresh}>
            {isLoading ? (
              <div className="flex justify-center items-center p-16 bg-gray-50 rounded-lg border border-gray-100 shadow-sm">
                <LoadingSpinner size={40} />
              </div>
            ) : (
              <OrdersContent
                activePeriod={activePeriod}
                todayOrders={todayOrders}
                recentOrders={recentOrders}
                allOrders={allOrders}
                onViewOrder={handleViewOrder}
                onEditOrder={handleEditOrder}
                onDeleteOrder={handleDeleteOrder}
                isProcessingAction={isProcessingAction}
              />
            )}
          </PullToRefresh>

          {/* Floating Action Button para mobile */}
          {isMobile && (
            <FloatingActionButton
              onClick={handleCreateNew}
              disabled={isProcessingAction}
              theme="primary"
            />
          )}

          <OrdersDialogs
            isDialogOpen={isCreateOrderDialogOpen}
            setIsDialogOpen={setIsCreateOrderDialogOpen}
            editingOrder={editingOrder}
            onCloseDialog={handleCloseDialog}
            isViewDialogOpen={isViewOrderDialogOpen}
            setIsViewDialogOpen={setIsViewOrderDialogOpen}
            viewingOrder={viewingOrder}
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            onConfirmDelete={handleConfirmDelete}
            isProcessingAction={isProcessingAction}
            isEditOrderDialogOpen={isEditOrderDialogOpen}
            setIsEditOrderDialogOpen={setIsEditOrderDialogOpen}
            isCreateOrderDialogOpen={isCreateOrderDialogOpen}
            setIsCreateOrderDialogOpen={setIsCreateOrderDialogOpen}
          />
        </div>
      </TooltipProvider>
    </ModernLayout>
  );
}

export default Orders;

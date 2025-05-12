
import React from "react";
import Layout from "@/components/Layout";
import { useOrdersPage } from "@/hooks/orders/useOrdersPage";
import OrdersFilters from "@/components/orders/OrdersFilters";
import OrdersContent from "@/components/orders/OrdersContent";
import OrdersDialogs from "@/components/orders/OrdersDialogs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import OrdersPageHeader from "@/components/orders/OrdersPageHeader";
import { TooltipProvider } from "@/components/ui/tooltip";
import EditOrderDialog from "@/components/orders/EditOrderDialog";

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
    todayOrders,
    recentOrders,
    allOrders,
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
    isCreateReceiptDialogOpen,
    setIsCreateReceiptDialogOpen
  } = useOrdersPage();

  const handleCreateNew = () => {
    setEditingOrder(undefined);
    setIsCreateOrderDialogOpen(true);
  };

  const handleCreateNewReceipt = () => {
    setEditingOrder(undefined);
    setIsCreateReceiptDialogOpen(true);
  };

  return (
    <Layout>
      <TooltipProvider>
        <div className="space-y-6">
          <OrdersPageHeader
            onCreateNew={handleCreateNew}
            onCreateNewReceipt={handleCreateNewReceipt}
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
          
          {/* Receipt Dialog */}
          <EditOrderDialog
            isOpen={isCreateReceiptDialogOpen}
            onOpenChange={setIsCreateReceiptDialogOpen}
            onSubmitSuccess={handleCloseDialog}
            isProcessingAction={isProcessingAction}
            isReceipt={true}
          />
        </div>
      </TooltipProvider>
    </Layout>
  );
}

export default Orders;

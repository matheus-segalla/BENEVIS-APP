
import React from "react";
import Layout from "@/components/Layout";
import { useOrdersPage } from "@/hooks/orders/useOrdersPage";
import PageHeader from "@/components/shared/PageHeader";
import OrdersFilters from "@/components/orders/OrdersFilters";
import OrdersContent from "@/components/orders/OrdersContent";
import OrdersDialogs from "@/components/orders/OrdersDialogs";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const Orders = () => {
  const {
    isCreateOrderDialogOpen: isDialogOpen,
    setIsCreateOrderDialogOpen: setIsDialogOpen,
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
    handleEditOrder,
    handleViewOrder,
    handleDeleteOrder,
    handleConfirmDelete,
    handleCloseDialog
  } = useOrdersPage();

  return (
    <Layout>
      <div className="space-y-6">
        <PageHeader
          title="Pedidos"
          description="Gerencie todos os seus pedidos"
          onCreateNew={() => {
            setEditingOrder(undefined);
            setIsDialogOpen(true);
          }} 
          createButtonText="Novo Pedido"
          isProcessingAction={isProcessingAction}
        />

        <OrdersFilters
          activePeriod={activePeriod}
          onPeriodChange={handlePeriodChange}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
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
          isDialogOpen={isDialogOpen}
          setIsDialogOpen={setIsDialogOpen}
          editingOrder={editingOrder}
          onCloseDialog={handleCloseDialog}
          isViewDialogOpen={isViewOrderDialogOpen}
          setIsViewDialogOpen={setIsViewOrderDialogOpen}
          viewingOrder={viewingOrder}
          isDeleteDialogOpen={isDeleteDialogOpen}
          setIsDeleteDialogOpen={setIsDeleteDialogOpen}
          onConfirmDelete={handleConfirmDelete}
          isProcessingAction={isProcessingAction}
        />
      </div>
    </Layout>
  );
};

export default Orders;

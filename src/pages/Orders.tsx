
import React from "react";
import Layout from "@/components/Layout";
import { useOrdersPage } from "@/hooks/orders/useOrdersPage";
import OrdersPageHeader from "@/components/orders/OrdersPageHeader";
import OrdersFilters from "@/components/orders/OrdersFilters";
import OrdersContent from "@/components/orders/OrdersContent";
import OrdersDialogs from "@/components/orders/OrdersDialogs";

const Orders = () => {
  const {
    isDialogOpen,
    setIsDialogOpen,
    editingOrder,
    setEditingOrder,
    searchTerm,
    setSearchTerm,
    activePeriod,
    handlePeriodChange,
    todayOrders,
    recentOrders,
    allOrders,
    isViewDialogOpen,
    setIsViewDialogOpen,
    viewingOrder,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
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
        <OrdersPageHeader 
          onCreateNew={() => {
            setEditingOrder(undefined);
            setIsDialogOpen(true);
          }} 
          isProcessingAction={isProcessingAction}
        />

        <OrdersFilters
          activePeriod={activePeriod}
          onPeriodChange={handlePeriodChange}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />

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

        <OrdersDialogs
          isDialogOpen={isDialogOpen}
          setIsDialogOpen={setIsDialogOpen}
          editingOrder={editingOrder}
          onCloseDialog={handleCloseDialog}
          isViewDialogOpen={isViewDialogOpen}
          setIsViewDialogOpen={setIsViewDialogOpen}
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

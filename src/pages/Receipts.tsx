
import React from "react";
import Layout from "@/components/Layout";
import { useReceiptsPage } from "@/hooks/receipts/useReceiptsPage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { TooltipProvider } from "@/components/ui/tooltip";
import ReceiptsPageHeader from "@/components/receipts/ReceiptsPageHeader";
import ReceiptsFilters from "@/components/receipts/ReceiptsFilters";
import ReceiptsContent from "@/components/receipts/ReceiptsContent";
import ReceiptsDialogs from "@/components/receipts/ReceiptsDialogs";

const Receipts = () => {
  const {
    isCreateReceiptDialogOpen,
    setIsCreateReceiptDialogOpen,
    editingReceipt,
    setEditingReceipt,
    searchTerm,
    setSearchTerm,
    selectedPeriod: activePeriod,
    handlePeriodChange,
    todayReceipts,
    recentReceipts,
    allReceipts,
    isViewReceiptDialogOpen,
    setIsViewReceiptDialogOpen,
    viewingReceipt,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    isLoading,
    isProcessingAction,
    selectedDate,
    setSelectedDate,
    handleEditReceipt,
    handleViewReceipt,
    handleDeleteReceipt,
    handleConfirmDelete,
    handleCloseDialog,
    isEditReceiptDialogOpen,
    setIsEditReceiptDialogOpen
  } = useReceiptsPage();

  const handleCreateNew = () => {
    setEditingReceipt(undefined);
    setIsCreateReceiptDialogOpen(true);
  };

  return (
    <Layout>
      <TooltipProvider>
        <div className="space-y-6">
          <ReceiptsPageHeader
            onCreateNew={handleCreateNew}
            isProcessingAction={isProcessingAction}
          />

          <ReceiptsFilters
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
            <ReceiptsContent
              activePeriod={activePeriod}
              todayReceipts={todayReceipts}
              recentReceipts={recentReceipts}
              allReceipts={allReceipts}
              onViewReceipt={handleViewReceipt}
              onEditReceipt={handleEditReceipt}
              onDeleteReceipt={handleDeleteReceipt}
              isProcessingAction={isProcessingAction}
            />
          )}

          <ReceiptsDialogs
            isDialogOpen={isCreateReceiptDialogOpen}
            setIsDialogOpen={setIsCreateReceiptDialogOpen}
            editingReceipt={editingReceipt}
            onCloseDialog={handleCloseDialog}
            isViewDialogOpen={isViewReceiptDialogOpen}
            setIsViewDialogOpen={setIsViewReceiptDialogOpen}
            viewingReceipt={viewingReceipt}
            isDeleteDialogOpen={isDeleteDialogOpen}
            setIsDeleteDialogOpen={setIsDeleteDialogOpen}
            onConfirmDelete={handleConfirmDelete}
            isProcessingAction={isProcessingAction}
            isEditReceiptDialogOpen={isEditReceiptDialogOpen}
            setIsEditReceiptDialogOpen={setIsEditReceiptDialogOpen}
            isCreateReceiptDialogOpen={isCreateReceiptDialogOpen}
            setIsCreateReceiptDialogOpen={setIsCreateReceiptDialogOpen}
          />
        </div>
      </TooltipProvider>
    </Layout>
  );
};

export default Receipts;

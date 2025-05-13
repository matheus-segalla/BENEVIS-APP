
import React from "react";
import Layout from "@/components/Layout";
import { useReceiptsPage } from "@/hooks/useReceiptsPage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ReceiptsPageHeader from "@/components/receipts/ReceiptsPageHeader";
import ReceiptsContent from "@/components/receipts/ReceiptsContent";
import ReceiptsDialogs from "@/components/receipts/ReceiptsDialogs";

const Receipts = () => {
  const {
    paginatedReceipts,
    isLoading,
    isDialogOpen,
    setIsDialogOpen,
    isViewReceiptDialogOpen,
    setIsViewReceiptDialogOpen,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    selectedReceipt,
    timePeriod,
    setTimePeriod,
    currentPage,
    setCurrentPage,
    totalPages,
    isProcessingAction,
    handleCreateReceipt,
    handleViewReceipt,
    handleEditReceipt,
    handleDeleteReceipt,
    handleConfirmDelete,
    handleCloseDialog,
    isEditReceiptDialogOpen,
    setIsEditReceiptDialogOpen,
    isCreateReceiptDialogOpen,
    setIsCreateReceiptDialogOpen
  } = useReceiptsPage();

  return (
    <Layout>
      <div className="space-y-6">
        <ReceiptsPageHeader
          timePeriod={timePeriod}
          setTimePeriod={setTimePeriod}
          onCreateNew={handleCreateReceipt}
          isProcessingAction={isProcessingAction}
        />

        {isLoading ? (
          <div className="flex justify-center p-8">
            <LoadingSpinner size={32} className="text-receipt-600" />
          </div>
        ) : (
          <ReceiptsContent
            receipts={paginatedReceipts}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalPages={totalPages}
            onViewReceipt={handleViewReceipt}
            onEditReceipt={handleEditReceipt}
            onDeleteReceipt={handleDeleteReceipt}
            isProcessingAction={isProcessingAction}
          />
        )}

        <ReceiptsDialogs
          isDialogOpen={isDialogOpen}
          setIsDialogOpen={setIsDialogOpen}
          selectedReceipt={selectedReceipt}
          isViewDialogOpen={isViewReceiptDialogOpen}
          setIsViewDialogOpen={setIsViewReceiptDialogOpen}
          isDeleteDialogOpen={isDeleteDialogOpen}
          setIsDeleteDialogOpen={setIsDeleteDialogOpen}
          onConfirmDelete={handleConfirmDelete}
          onSubmitSuccess={handleCloseDialog}
          isProcessingAction={isProcessingAction}
          isEditReceiptDialogOpen={isEditReceiptDialogOpen}
          setIsEditReceiptDialogOpen={setIsEditReceiptDialogOpen}
          isCreateReceiptDialogOpen={isCreateReceiptDialogOpen}
          setIsCreateReceiptDialogOpen={setIsCreateReceiptDialogOpen}
        />
      </div>
    </Layout>
  );
};

export default Receipts;

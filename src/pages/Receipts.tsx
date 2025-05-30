
import React from "react";
import ModernLayout from "@/components/ModernLayout";
import { useReceiptsPage } from "@/hooks/useReceiptsPage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ReceiptsContent from "@/components/receipts/ReceiptsContent";
import ReceiptsDialogs from "@/components/receipts/ReceiptsDialogs";
import { Receipt } from "lucide-react";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";
import StandardPeriodFilter from "@/components/shared/StandardPeriodFilter";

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
    <ModernLayout>
      <div className="space-y-6">
        <ColoredPageHeader
          title="Recibos"
          description="Gerencie todos os recibos emitidos pela empresa"
          icon={Receipt}
          theme="receipt"
          onCreateNew={handleCreateReceipt}
          createButtonText="Novo Recibo"
          isProcessingAction={isProcessingAction}
        />

        {/* Period selector as independent component */}
        <div className="bg-white rounded-lg border border-receipt-200 p-4 shadow-sm">
          <StandardPeriodFilter 
            currentPeriod={timePeriod} 
            onPeriodChange={setTimePeriod} 
          />
        </div>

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
    </ModernLayout>
  );
};

export default Receipts;

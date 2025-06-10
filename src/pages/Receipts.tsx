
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
    isViewReceiptDialogOpen,
    isDeleteDialogOpen,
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
    isEditReceiptDialogOpen,
    isCreateReceiptDialogOpen,
    // Use the specific close handlers
    handleCloseCreateDialog,
    handleCloseViewDialog,
    handleCloseEditDialog,
    handleCloseDeleteDialog
  } = useReceiptsPage();

  console.log("=== RECEIPTS PAGE - RENDER ===", {
    isCreateReceiptDialogOpen,
    isEditReceiptDialogOpen,
    isViewReceiptDialogOpen,
    isDeleteDialogOpen,
    selectedReceiptId: selectedReceipt?.id
  });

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
          selectedReceipt={selectedReceipt}
          isViewDialogOpen={isViewReceiptDialogOpen}
          isDeleteDialogOpen={isDeleteDialogOpen}
          onConfirmDelete={handleConfirmDelete}
          isProcessingAction={isProcessingAction}
          isEditReceiptDialogOpen={isEditReceiptDialogOpen}
          isCreateReceiptDialogOpen={isCreateReceiptDialogOpen}
          // Use specific close handlers to avoid loops
          handleCloseCreateDialog={handleCloseCreateDialog}
          handleCloseViewDialog={handleCloseViewDialog}
          handleCloseEditDialog={handleCloseEditDialog}
          handleCloseDeleteDialog={handleCloseDeleteDialog}
        />
      </div>
    </ModernLayout>
  );
};

export default Receipts;

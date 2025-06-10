
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import { differenceInDays, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { useReceipts } from "@/hooks/useReceipts";
import type { StandardPeriod } from "@/components/shared/StandardPeriodFilter";

export const useReceiptsPage = () => {
  const { 
    receipts, 
    isLoading,
    loadReceipts,
    deleteReceipt,
  } = useReceipts();
  
  // Simplified dialog states - each one is independent
  const [isCreateReceiptDialogOpen, setIsCreateReceiptDialogOpen] = useState(false);
  const [isViewReceiptDialogOpen, setIsViewReceiptDialogOpen] = useState(false);
  const [isEditReceiptDialogOpen, setIsEditReceiptDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Selected receipt for operations
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  
  // Time period filter using StandardPeriod type
  const [timePeriod, setTimePeriod] = useState<StandardPeriod>("day");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const RECEIPTS_PER_PAGE = 6;

  // Load receipts when component mounts
  useEffect(() => {
    loadReceipts();
  }, []);

  // Filter receipts based on selected time period
  const filteredReceipts = receipts.filter(receipt => {
    if (timePeriod === "all") return true;
    
    const receiptDate = new Date(receipt.receipt_date);
    const today = new Date();
    
    switch (timePeriod) {
      case "day":
        return (
          receiptDate >= startOfDay(today) && 
          receiptDate <= endOfDay(today)
        );
      case "week":
        return (
          receiptDate >= startOfWeek(today, { weekStartsOn: 0 }) && 
          receiptDate <= endOfWeek(today, { weekStartsOn: 0 })
        );
      case "month":
        return (
          receiptDate >= startOfMonth(today) && 
          receiptDate <= endOfMonth(today)
        );
      default:
        return true;
    }
  });

  // Paginated receipts
  const totalPages = Math.ceil(filteredReceipts.length / RECEIPTS_PER_PAGE);
  const paginatedReceipts = filteredReceipts.slice(
    (currentPage - 1) * RECEIPTS_PER_PAGE,
    currentPage * RECEIPTS_PER_PAGE
  );

  // Reset to first page when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [timePeriod]);

  // Receipt CRUD operations - simplified with debug logs
  const handleCreateReceipt = () => {
    console.log("=== RECEIPTS PAGE - CREATE RECEIPT ===");
    setSelectedReceipt(null);
    setIsCreateReceiptDialogOpen(true);
  };

  const handleViewReceipt = (receipt: Receipt) => {
    console.log("=== RECEIPTS PAGE - VIEW RECEIPT ===", { receiptId: receipt.id });
    setSelectedReceipt(receipt);
    setIsViewReceiptDialogOpen(true);
  };

  const handleEditReceipt = (receipt: Receipt) => {
    console.log("=== RECEIPTS PAGE - EDIT RECEIPT ===", { receiptId: receipt.id });
    setSelectedReceipt(receipt);
    setIsEditReceiptDialogOpen(true);
  };

  const handleDeleteReceipt = (receipt: Receipt) => {
    console.log("=== RECEIPTS PAGE - DELETE RECEIPT ===", { receiptId: receipt.id });
    setSelectedReceipt(receipt);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (selectedReceipt) {
      console.log("=== RECEIPTS PAGE - CONFIRM DELETE ===", { receiptId: selectedReceipt.id });
      setIsProcessingAction(true);
      try {
        await deleteReceipt(selectedReceipt.id);
        toast.success("Recibo excluído com sucesso");
      } catch (error) {
        console.error("Erro ao excluir recibo:", error);
        toast.error("Erro ao excluir recibo");
      } finally {
        setIsProcessingAction(false);
        setIsDeleteDialogOpen(false);
        setSelectedReceipt(null);
      }
    }
  };

  // Simplified close handlers for each dialog type
  const handleCloseCreateDialog = () => {
    console.log("=== RECEIPTS PAGE - CLOSE CREATE DIALOG ===");
    setIsCreateReceiptDialogOpen(false);
    setSelectedReceipt(null);
    loadReceipts();
  };

  const handleCloseViewDialog = () => {
    console.log("=== RECEIPTS PAGE - CLOSE VIEW DIALOG ===");
    setIsViewReceiptDialogOpen(false);
    setSelectedReceipt(null);
  };

  const handleCloseEditDialog = () => {
    console.log("=== RECEIPTS PAGE - CLOSE EDIT DIALOG ===");
    setIsEditReceiptDialogOpen(false);
    setSelectedReceipt(null);
    loadReceipts();
  };

  const handleCloseDeleteDialog = () => {
    console.log("=== RECEIPTS PAGE - CLOSE DELETE DIALOG ===");
    setIsDeleteDialogOpen(false);
    setSelectedReceipt(null);
  };

  return {
    receipts,
    filteredReceipts,
    paginatedReceipts,
    isLoading,
    isCreateReceiptDialogOpen,
    setIsCreateReceiptDialogOpen,
    isViewReceiptDialogOpen,
    setIsViewReceiptDialogOpen,
    isEditReceiptDialogOpen,
    setIsEditReceiptDialogOpen,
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
    // Specific close handlers for each dialog
    handleCloseCreateDialog,
    handleCloseViewDialog,
    handleCloseEditDialog,
    handleCloseDeleteDialog,
    // For compatibility with component props (deprecated)
    isDialogOpen: isCreateReceiptDialogOpen || isEditReceiptDialogOpen,
    setIsDialogOpen: (open: boolean) => {
      if (!open) {
        setIsCreateReceiptDialogOpen(false);
        setIsEditReceiptDialogOpen(false);
      }
    },
    handleCloseDialog: handleCloseEditDialog // deprecated
  };
};

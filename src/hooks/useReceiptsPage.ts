
import { useState, useEffect } from "react";
import { toast } from "@/components/ui/use-toast";
import { differenceInDays, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { useReceipts } from "@/hooks/useReceipts";

export type TimePeriod = "day" | "week" | "month" | "all";

export const useReceiptsPage = () => {
  const { 
    receipts, 
    isLoading,
    loadReceipts,
    deleteReceipt,
  } = useReceipts();
  
  // Dialog states
  const [isCreateReceiptDialogOpen, setIsCreateReceiptDialogOpen] = useState(false);
  const [isViewReceiptDialogOpen, setIsViewReceiptDialogOpen] = useState(false);
  const [isEditReceiptDialogOpen, setIsEditReceiptDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Selected receipt for operations
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  
  // Time period filter (replace search) - Changed default from "all" to "day"
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("day");
  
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

  // Receipt CRUD operations
  const handleCreateReceipt = () => {
    setIsCreateReceiptDialogOpen(true);
  };

  const handleViewReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setIsViewReceiptDialogOpen(true);
  };

  const handleEditReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setIsEditReceiptDialogOpen(true);
  };

  const handleDeleteReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setIsDeleteDialogOpen(true);
  };

  // Modified to return a Promise<void>
  const handleConfirmDelete = async (): Promise<void> => {
    if (selectedReceipt) {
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

  const handleCloseDialog = () => {
    setIsCreateReceiptDialogOpen(false);
    setIsEditReceiptDialogOpen(false);
    setIsViewReceiptDialogOpen(false);
    setSelectedReceipt(null);
    loadReceipts();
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
    handleCloseDialog,
    // For compatibility with component props
    isDialogOpen: isCreateReceiptDialogOpen || isEditReceiptDialogOpen,
    setIsDialogOpen: (open: boolean) => {
      if (!open) {
        setIsCreateReceiptDialogOpen(false);
        setIsEditReceiptDialogOpen(false);
      } else if (selectedReceipt) {
        setIsEditReceiptDialogOpen(true);
      } else {
        setIsCreateReceiptDialogOpen(true);
      }
    }
  };
};

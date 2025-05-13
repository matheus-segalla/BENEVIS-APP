
import { useState, useEffect } from "react";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";
import { 
  fetchReceipts as fetchReceiptsApi, 
  fetchReceiptWithItems as fetchReceiptWithItemsApi 
} from "@/services/receipts";
import { 
  createReceipt as createReceiptApi, 
  updateReceipt as updateReceiptApi, 
  deleteReceipt as deleteReceiptApi 
} from "@/services/receipts";
import { toast } from "@/components/ui/sonner";

/**
 * Hook for managing receipts state and operations
 */
export const useReceipts = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Loads all receipts
   */
  const loadReceipts = async (): Promise<Receipt[]> => {
    setIsLoading(true);
    try {
      const data = await fetchReceiptsApi();
      setReceipts(data);
      return data;
    } catch (error) {
      console.error("Error loading receipts:", error);
      toast.error("Erro ao carregar recibos");
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Loads a single receipt with its items
   */
  const loadReceiptWithItems = async (receiptId: string): Promise<Receipt | null> => {
    setIsLoading(true);
    try {
      const receipt = await fetchReceiptWithItemsApi(receiptId);
      return receipt;
    } catch (error) {
      console.error("Error loading receipt details:", error);
      toast.error("Erro ao carregar detalhes do recibo");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Adds a new receipt
   */
  const addReceipt = async (
    receipt: NewReceipt, 
    items: Omit<ReceiptItem, "receipt_id" | "id">[]
  ): Promise<Receipt | null> => {
    setIsLoading(true);
    try {
      const newReceipt = await createReceiptApi(receipt, items);
      if (newReceipt) {
        setReceipts(prev => [newReceipt, ...prev]);
      }
      return newReceipt;
    } catch (error) {
      console.error("Error adding receipt:", error);
      toast.error("Erro ao adicionar recibo");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Updates an existing receipt
   */
  const updateReceiptData = async (
    receiptId: string, 
    updates: Partial<Receipt>, 
    items: ReceiptItem[]
  ): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await updateReceiptApi(receiptId, updates, items);
      if (success) {
        // Refresh the receipts list
        await loadReceipts();
      }
      return success;
    } catch (error) {
      console.error("Error updating receipt:", error);
      toast.error("Erro ao atualizar recibo");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Deletes a receipt
   */
  const deleteReceiptData = async (receiptId: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const success = await deleteReceiptApi(receiptId);
      if (success) {
        setReceipts(prev => prev.filter(receipt => receipt.id !== receiptId));
      }
      return success;
    } catch (error) {
      console.error("Error deleting receipt:", error);
      toast.error("Erro ao excluir recibo");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Load receipts on initial mount
  useEffect(() => {
    loadReceipts();
  }, []);

  return {
    receipts,
    isLoading,
    loadReceipts,
    loadReceiptWithItems,
    addReceipt,
    updateReceipt: updateReceiptData,
    deleteReceipt: deleteReceiptData
  };
};

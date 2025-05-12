
import { useState } from "react";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";
import { 
  fetchReceipts, 
  fetchReceiptWithItems,
  createReceipt,
  updateReceipt,
  deleteReceipt as deleteReceiptService
} from "@/services/receiptsService";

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
      const loadedReceipts = await fetchReceipts();
      setReceipts(loadedReceipts);
      return loadedReceipts;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Loads a single receipt with its items
   */
  const loadReceiptWithItems = async (receiptId: string): Promise<Receipt | null> => {
    return fetchReceiptWithItems(receiptId);
  };

  /**
   * Adds a new receipt
   */
  const addReceipt = async (
    receipt: NewReceipt, 
    items: Omit<ReceiptItem, "receipt_id" | "id">[]
  ): Promise<Receipt | null> => {
    const newReceipt = await createReceipt(receipt, items);
    
    if (newReceipt) {
      setReceipts(prev => [newReceipt, ...prev]);
      return newReceipt;
    }
    
    return null;
  };

  /**
   * Updates an existing receipt
   */
  const updateReceiptData = async (
    receiptId: string, 
    updates: Partial<Receipt>, 
    items: ReceiptItem[]
  ): Promise<boolean> => {
    const success = await updateReceipt(receiptId, updates, items);
    
    if (success) {
      // Update local state
      setReceipts(prev => 
        prev.map(r => r.id === receiptId ? { ...r, ...updates, items } : r)
      );
    }
    
    return success;
  };

  /**
   * Deletes a receipt
   */
  const deleteReceipt = async (receiptId: string): Promise<boolean> => {
    const success = await deleteReceiptService(receiptId);
    
    if (success) {
      // Update local state
      setReceipts(prev => prev.filter(r => r.id !== receiptId));
    }
    
    return success;
  };

  return {
    receipts,
    isLoading,
    loadReceipts,
    loadReceiptWithItems,
    addReceipt,
    updateReceipt: updateReceiptData,
    deleteReceipt
  };
};

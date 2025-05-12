
import { useState } from "react";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";

/**
 * Hook for managing receipts state and operations
 * 
 * NOTE: Functionality temporarily disabled due to type issues with Supabase
 */
export const useReceipts = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Loads all receipts (temporarily disabled)
   */
  const loadReceipts = async (): Promise<Receipt[]> => {
    return [];
  };

  /**
   * Loads a single receipt with its items (temporarily disabled)
   */
  const loadReceiptWithItems = async (receiptId: string): Promise<Receipt | null> => {
    return null;
  };

  /**
   * Adds a new receipt (temporarily disabled)
   */
  const addReceipt = async (
    receipt: NewReceipt, 
    items: Omit<ReceiptItem, "receipt_id" | "id">[]
  ): Promise<Receipt | null> => {
    return null;
  };

  /**
   * Updates an existing receipt (temporarily disabled)
   */
  const updateReceiptData = async (
    receiptId: string, 
    updates: Partial<Receipt>, 
    items: ReceiptItem[]
  ): Promise<boolean> => {
    return false;
  };

  /**
   * Deletes a receipt (temporarily disabled)
   */
  const deleteReceipt = async (receiptId: string): Promise<boolean> => {
    return false;
  };

  return {
    receipts,
    isLoading: false,
    loadReceipts,
    loadReceiptWithItems,
    addReceipt,
    updateReceipt: updateReceiptData,
    deleteReceipt
  };
};

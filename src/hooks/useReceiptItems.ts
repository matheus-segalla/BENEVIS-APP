
import { useState, useEffect } from "react";
import { toast } from "sonner";
import type { ReceiptItem } from "@/types/receipts";
import { 
  createReceiptItem, 
  updateReceiptItem 
} from "@/services/receiptItemsService";
import { sumCurrency } from "@/lib/money";

/**
 * Hook for managing receipt items state and operations
 */
export const useReceiptItems = (initialItems: ReceiptItem[] = []) => {
  const [items, setItems] = useState<ReceiptItem[]>(initialItems);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Recalculate total whenever items change
    const newTotal = sumCurrency(items.map((item) => item.subtotal || 0));
    setTotal(newTotal);
  }, [items]);

  /**
   * Loads existing items without showing notifications (for editing existing receipts)
   */
  const loadItems = (itemsToLoad: ReceiptItem[]) => {
    setItems(itemsToLoad);
    console.log("Receipt items loaded for editing:", itemsToLoad.length);
  };

  /**
   * Adds a new item to the receipt (shows notification for new additions)
   */
  const handleAddItem = (newItem: Omit<ReceiptItem, "id">) => {
    const itemWithId = createReceiptItem(newItem);
    setItems((prevItems) => [...prevItems, itemWithId]);
    return true;
  };

  /**
   * Removes an item from the receipt
   */
  const handleRemoveItem = (index: number) => {
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    setItems(updatedItems);
    toast.success("Item removido da lista");
    return true;
  };

  /**
   * Updates an existing item in the receipt
   */
  const handleUpdateItem = (index: number, updatedFields: Partial<ReceiptItem>) => {
    setItems((prevItems) => {
      const updated = [...prevItems];
      updated[index] = updateReceiptItem(updated[index], updatedFields);
      return updated;
    });
  };

  /**
   * Reset items to initial state or empty array
   */
  const resetItems = () => {
    setItems([]);
    setTotal(0);
    console.log("Receipt items have been reset");
  };

  return {
    items,
    total,
    loadItems,
    addItem: handleAddItem,
    removeItem: handleRemoveItem,
    updateItem: handleUpdateItem,
    resetItems
  };
};

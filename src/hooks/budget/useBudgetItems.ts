
import { useState, useMemo, useCallback, useEffect } from "react";
import type { DraftBudgetItem, BudgetItem } from "@/types/budget";

// Helper function to convert BudgetItem[] to DraftBudgetItem[]
const convertBudgetItemsToDraft = (items: BudgetItem[]): DraftBudgetItem[] => {
  return items.map(item => ({
    product_id: item.product_id,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    subtotal: Number(item.quantity) * Number(item.unit_price),
    observation: item.observation
  }));
};

// Helper to calculate total from items
const calculateTotalFromItems = (items: DraftBudgetItem[]): number => {
  return items.reduce(
    (acc, item) => acc + item.unit_price * item.quantity,
    0
  );
};

export const useBudgetItems = (initialItems: BudgetItem[] = []) => {
  // Convert initial items if needed and memoize the result
  const initialDraftItems = useMemo(() => 
    convertBudgetItemsToDraft(initialItems), 
    [
      initialItems.length,
      // Track first and last item to detect most changes
      initialItems[0]?.id,
      initialItems[initialItems.length - 1]?.id
    ]
  );

  const [items, setItems] = useState<DraftBudgetItem[]>(initialDraftItems);
  // Calculate total whenever items change
  const total = useMemo(() => calculateTotalFromItems(items), [items]);

  // Update items when initialItems change significantly
  useEffect(() => {
    if (initialItems.length !== items.length) {
      setItems(convertBudgetItemsToDraft(initialItems));
    }
  }, [initialItems.length]);

  const addItem = useCallback((item: DraftBudgetItem) => {
    setItems((prev) => [...prev, item]);
  }, []);

  const updateItem = useCallback((index: number, updatedFields: Partial<DraftBudgetItem>) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[index], ...updatedFields };
      
      // Se estamos atualizando a quantidade ou o preço, recalcular o subtotal
      if ('quantity' in updatedFields || 'unit_price' in updatedFields) {
        item.subtotal = Number(item.quantity) * Number(item.unit_price);
      }
      
      updated[index] = item;
      return updated;
    });
  }, []);

  const removeItem = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const resetItems = useCallback((newItems: DraftBudgetItem[] | BudgetItem[] = []) => {
    // If items are BudgetItem[], convert them to DraftBudgetItem[]
    if (newItems.length > 0 && 'budget_id' in newItems[0]) {
      setItems(convertBudgetItemsToDraft(newItems as BudgetItem[]));
    } else {
      setItems(newItems as DraftBudgetItem[]);
    }
  }, []);

  return {
    items,
    setItems,
    addItem,
    updateItem,
    removeItem,
    resetItems,
    total,
  };
};

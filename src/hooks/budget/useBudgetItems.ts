
import { useState } from "react";
import type { DraftBudgetItem, BudgetItem } from "@/types/budget";
import { calculateItemSubtotal, sumCurrency } from "@/lib/money";

export const useBudgetItems = (initialItems: BudgetItem[] = []) => {
  // Transform BudgetItem[] to DraftBudgetItem[] by calculating subtotal
  const initialDraftItems: DraftBudgetItem[] = initialItems.map(item => ({
    product_id: item.product_id,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    subtotal: calculateItemSubtotal(item.quantity, item.unit_price),
    observation: item.observation
  }));

  const [items, setItems] = useState<DraftBudgetItem[]>(initialDraftItems);

  const addItem = (item: DraftBudgetItem) => {
    setItems((prev) => [...prev, item]);
  };

  const updateItem = (index: number, updatedFields: Partial<DraftBudgetItem>) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[index], ...updatedFields };
      
      // Se estamos atualizando a quantidade ou o preço, recalcular o subtotal
      if ('quantity' in updatedFields || 'unit_price' in updatedFields) {
        item.subtotal = calculateItemSubtotal(item.quantity, item.unit_price);
      }
      
      updated[index] = item;
      return updated;
    });
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const resetItems = (newItems: DraftBudgetItem[] | BudgetItem[] = []) => {
    // If items are BudgetItem[], convert them to DraftBudgetItem[]
    if (newItems.length > 0 && 'budget_id' in newItems[0]) {
      const draftItems = (newItems as BudgetItem[]).map(item => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: calculateItemSubtotal(item.quantity, item.unit_price),
        observation: item.observation
      }));
      setItems(draftItems);
    } else {
      setItems(newItems as DraftBudgetItem[]);
    }
  };

  const total = sumCurrency(
    items.map((item) => calculateItemSubtotal(item.quantity, item.unit_price))
  );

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

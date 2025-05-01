import { useState } from "react";
import type { DraftBudgetItem } from "@/types/budget";

export const useBudgetItems = () => {
  const [items, setItems] = useState<DraftBudgetItem[]>([]);

  const addItem = (item: DraftBudgetItem) => {
    setItems((prev) => [...prev, item]);
  };

  const updateItem = (index: number, updatedFields: Partial<DraftBudgetItem>) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, ...updatedFields } : item
      )
    );
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const resetItems = (newItems: DraftBudgetItem[] = []) => {
    setItems(newItems);
  };

  const total = items.reduce(
    (acc, item) => acc + item.unit_price * item.quantity,
    0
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

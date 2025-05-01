// src/hooks/budget/useBudgetItems.ts
import { useState } from "react";
import type { BudgetItem } from "@/types/budget";

export const useBudgetItems = (initialItems: BudgetItem[] = []) => {
    const [items, setItems] = useState<BudgetItem[]>(initialItems);

    const addItem = (item: BudgetItem) => {
        setItems((prev) => [...prev, item]);
    };

    const updateItem = (index: number, updated: Partial<BudgetItem>) => {
        setItems((prev) =>
            prev.map((item, i) => (i === index ? { ...item, ...updated } : item))
        );
    };

    const removeItem = (index: number) => {
        setItems((prev) => prev.filter((_, i) => i !== index));
    };

    const resetItems = (newItems: BudgetItem[]) => setItems(newItems);

    const total = items.reduce(
        (acc, item) =>
            acc + Number(item.unit_price || 0) * Number(item.quantity || 0),
        0
    );

    return { items, addItem, updateItem, removeItem, resetItems, setItems, total };
};

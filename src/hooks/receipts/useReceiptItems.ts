
import { useState, useEffect } from "react";
import { toast } from "sonner";
import type { ReceiptItem } from "@/types/receipts";

export const useReceiptItems = (initialItems: ReceiptItem[] = []) => {
  const [items, setItems] = useState<ReceiptItem[]>(initialItems);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Recalculate total whenever items change
    const newTotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    setTotal(newTotal);
  }, [items]);

  const handleAddItem = (newItem: Omit<ReceiptItem, "id">) => {
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as ReceiptItem;
    setItems((prevItems) => [...prevItems, itemWithId]);
    toast.success("Item adicionado ao recibo");
    return true;
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    setItems(updatedItems);
    toast.success("Item removido da lista");
    return true;
  };

  const handleUpdateItem = (index: number, updatedFields: Partial<ReceiptItem>) => {
    setItems((prevItems) => {
      const updated = [...prevItems];
      const item = { ...updated[index], ...updatedFields };
      
      // Se estamos atualizando a quantidade ou o preço, recalcular o subtotal
      if ('quantity' in updatedFields || 'unit_price' in updatedFields) {
        item.subtotal = Number(item.quantity) * Number(item.unit_price);
      }
      
      updated[index] = item;
      return updated;
    });
  };

  // Reset items to initial state or empty array
  const resetItems = (newInitialItems: ReceiptItem[] = []) => {
    setItems(newInitialItems);
  };

  return {
    items,
    total,
    addItem: handleAddItem,
    removeItem: handleRemoveItem,
    updateItem: handleUpdateItem,
    resetItems
  };
};

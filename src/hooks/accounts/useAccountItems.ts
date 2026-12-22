
import { useState, useEffect } from "react";
import { toast } from "sonner";
import type { AccountItem } from "@/types/accounts";
import { calculateItemSubtotal, sumCurrency } from "@/lib/money";

export const useAccountItems = (initialItems: AccountItem[] = []) => {
  const [items, setItems] = useState<AccountItem[]>(initialItems);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Recalculate total whenever items change
    const newTotal = sumCurrency(items.map((item) => item.subtotal || 0));
    setTotal(newTotal);
  }, [items]);

  const handleAddItem = (newItem: Omit<AccountItem, "id">) => {
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as AccountItem;
    setItems((prevItems) => [...prevItems, itemWithId]);
    toast.success("Item adicionado à conta");
    return true;
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    setItems(updatedItems);
    toast.success("Item removido da lista");
    return true;
  };

  const handleUpdateItem = (index: number, updatedFields: Partial<AccountItem>) => {
    setItems((prevItems) => {
      const updated = [...prevItems];
      const item = { ...updated[index], ...updatedFields };
      
      // Se estamos atualizando a quantidade ou o preço, recalcular o subtotal
      if ('quantity' in updatedFields || 'unit_price' in updatedFields) {
        item.subtotal = calculateItemSubtotal(item.quantity, item.unit_price);
      }
      
      updated[index] = item;
      return updated;
    });
  };

  // Reset items to initial state or empty array
  const resetItems = (newInitialItems: AccountItem[] = []) => {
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

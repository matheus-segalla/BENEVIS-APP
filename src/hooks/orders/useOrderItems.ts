
import { useState, useEffect } from "react";
import { toast } from "sonner";
import type { OrderItem } from "@/types/orders";

export const useOrderItems = (initialItems: OrderItem[] = []) => {
  const [items, setItems] = useState<OrderItem[]>(initialItems);
  const [total, setTotal] = useState(0);

  // Reset items when initialItems change (e.g. when editing a different order)
  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    // Recalculate total whenever items change
    const newTotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    setTotal(newTotal);
  }, [items]);

  const handleAddItem = (newItem: Omit<OrderItem, "id">) => {
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as OrderItem;
    setItems((prevItems) => [...prevItems, itemWithId]);
    toast.success("Item adicionado ao pedido");
    return true;
  };

  const handleRemoveItem = (index: number) => {
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    setItems(updatedItems);
    toast.success("Item removido da lista");
    return true;
  };

  const handleUpdateItem = (index: number, updatedFields: Partial<OrderItem>) => {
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
  const resetItems = (newInitialItems: OrderItem[] = []) => {
    setItems(newInitialItems);
  };

  return {
    items,
    total,
    addItem: handleAddItem,
    removeItem: handleRemoveItem,
    updateItem: handleUpdateItem,
    resetItems,
    setItems
  };
};


import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import type { OrderItem } from "@/types/orders";

export const useOrderItems = (initialItems: OrderItem[] = []) => {
  const [items, setItems] = useState<OrderItem[]>(initialItems);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    // Recalculate total whenever items change
    const newTotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    setTotal(newTotal);
  }, [items]);

  const handleAddItem = (newItem: Omit<OrderItem, "id">) => {
    console.log("Adding item:", newItem);
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as OrderItem;
    setItems((prevItems) => [...prevItems, itemWithId]);
    toast.success("Item adicionado ao pedido");
    return true;
  };

  const handleRemoveItem = (index: number) => {
    console.log(`Removing item at index ${index}`);
    // Check if index is valid
    if (index < 0 || index >= items.length) {
      console.error(`Invalid index: ${index}, items length: ${items.length}`);
      return false;
    }
    
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    setItems(updatedItems);
    toast.success("Item removido da lista");
    return true;
  };

  const handleUpdateItem = (index: number, updatedFields: Partial<OrderItem>) => {
    console.log(`Updating item at index ${index}:`, updatedFields);
    
    setItems((prevItems) => {
      // Make sure we're not out of bounds
      if (index < 0 || index >= prevItems.length) {
        console.error(`Invalid index: ${index}, items length: ${prevItems.length}`);
        return prevItems;
      }
      
      const updated = [...prevItems];
      const item = { ...updated[index], ...updatedFields };
      
      // Se estamos atualizando a quantidade ou o preço, recalcular o subtotal
      if ('quantity' in updatedFields || 'unit_price' in updatedFields) {
        item.subtotal = Number(item.quantity) * Number(item.unit_price);
      }
      
      updated[index] = item;
      console.log(`Item at index ${index} updated:`, item);
      return updated;
    });
    
    // Don't show a toast for every update as it can be distracting during typing
    return true;
  };

  // Reset items to initial state or empty array, implemented as a callback
  const resetItems = useCallback((newInitialItems: OrderItem[] = []) => {
    console.log("Resetting items to:", newInitialItems);
    setItems(newInitialItems);
  }, []);

  return {
    items,
    total,
    addItem: handleAddItem,
    removeItem: handleRemoveItem,
    updateItem: handleUpdateItem,
    resetItems
  };
};


import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import type { OrderItem } from "@/types/orders";

export const useOrderItems = (initialItems: OrderItem[] = []) => {
  const [items, setItems] = useState<OrderItem[]>(initialItems);
  const [total, setTotal] = useState(0);

  // Memoize the initial state to prevent unnecessary updates
  const memoizedInitialItems = useMemo(() => initialItems, [
    // Only update if the length changes or it's a different reference with items
    initialItems.length > 0 ? initialItems : null
  ]);

  // Reset items when initialItems change (e.g. when editing a different order)
  useEffect(() => {
    // Skip unnecessary updates - prevent infinite loops when empty arrays
    if (memoizedInitialItems.length === 0 && items.length === 0) {
      return;
    }
    
    // Skip if arrays have same content (simple deep comparison)
    if (JSON.stringify(memoizedInitialItems) === JSON.stringify(items)) {
      return;
    }
    
    setItems(memoizedInitialItems);
  }, [memoizedInitialItems, items]);

  // Recalculate total whenever items change
  useEffect(() => {
    // Calculate a new total based on current items
    const newTotal = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    setTotal(newTotal);
  }, [items]);

  // Add a new item to the list
  const handleAddItem = (newItem: Omit<OrderItem, "id">) => {
    // Add an ID to the new item
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as OrderItem;
    
    setItems((prevItems) => [...prevItems, itemWithId]);
    toast.success("Item adicionado ao pedido");
    return true;
  };

  // Remove an item from the list
  const handleRemoveItem = (index: number) => {
    const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
    setItems(updatedItems);
    toast.success("Item removido da lista");
    return true;
  };

  // Update an item in the list
  const handleUpdateItem = (index: number, updatedFields: Partial<OrderItem>) => {
    setItems((prevItems) => {
      const updated = [...prevItems];
      const item = { ...updated[index], ...updatedFields };
      
      // Recalculate subtotal if quantity or price was updated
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

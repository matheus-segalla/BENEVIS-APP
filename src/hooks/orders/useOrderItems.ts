
import { useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "sonner";
import type { OrderItem } from "@/types/orders";
import { useDebounceCallback } from "@/hooks/useDebounceCallback";

// Helper function to compare arrays of OrderItems efficiently
const areOrderItemsEqual = (itemsA: OrderItem[], itemsB: OrderItem[]): boolean => {
  if (itemsA.length !== itemsB.length) return false;
  
  for (let i = 0; i < itemsA.length; i++) {
    const a = itemsA[i];
    const b = itemsB[i];
    
    // Compare essential properties that affect calculations
    if (a.id !== b.id || 
        a.product_id !== b.product_id || 
        a.quantity !== b.quantity || 
        a.unit_price !== b.unit_price || 
        a.subtotal !== b.subtotal) {
      return false;
    }
  }
  
  return true;
};

export const useOrderItems = (initialItems: OrderItem[] = []) => {
  const [items, setItems] = useState<OrderItem[]>(initialItems);
  const [total, setTotal] = useState(0);

  // Memoize the initial items to prevent unnecessary updates
  const memoizedInitialItems = useMemo(() => initialItems, [
    // Avoid using JSON.stringify - instead we track essentials
    initialItems.length, 
    // Track only first and last item to detect most changes without deep comparison
    initialItems[0]?.id,
    initialItems[initialItems.length - 1]?.id
  ]);

  // Debounced calculation of total to avoid excessive re-renders
  const calculateTotalDebounced = useDebounceCallback((itemsToTotal: OrderItem[]) => {
    const newTotal = itemsToTotal.reduce((sum, item) => sum + (item.subtotal || 0), 0);
    setTotal(newTotal);
  }, 100);

  // Reset items when initialItems change (e.g. when editing a different order)
  useEffect(() => {
    if (!areOrderItemsEqual(memoizedInitialItems, items)) {
      console.log("useOrderItems: Atualizando itens com base nos initialItems");
      setItems(memoizedInitialItems);
    }
  }, [memoizedInitialItems]);

  // Recalculate total whenever items change
  useEffect(() => {
    console.log("useOrderItems: Recalculando total para", items.length, "itens");
    calculateTotalDebounced(items);
  }, [items, calculateTotalDebounced]);

  // Add a new item to the list
  const handleAddItem = useCallback((newItem: Omit<OrderItem, "id" | "order_id">) => {
    // Add an ID to the new item
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as OrderItem;
    
    console.log("useOrderItems: Adicionando novo item", itemWithId);
    
    setItems((prevItems) => [...prevItems, itemWithId]);
    toast.success("Item adicionado ao pedido");
    return true;
  }, []);

  // Remove an item from the list
  const handleRemoveItem = useCallback((index: number) => {
    console.log("useOrderItems: Removendo item do índice", index);
    
    setItems((prevItems) => {
      const updatedItems = [...prevItems.slice(0, index), ...prevItems.slice(index + 1)];
      console.log("useOrderItems: Lista atualizada após remoção:", updatedItems);
      return updatedItems;
    });
    
    toast.success("Item removido da lista");
    return true;
  }, []);

  // Update an item in the list
  const handleUpdateItem = useCallback((index: number, updatedFields: Partial<OrderItem>) => {
    console.log("useOrderItems: Atualizando item no índice", index, "com", updatedFields);
    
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
    
    return true;
  }, []);

  // Reset items to initial state or empty array
  const resetItems = useCallback((newInitialItems: OrderItem[] = []) => {
    console.log("useOrderItems: Resetando itens para", newInitialItems.length, "itens");
    setItems(newInitialItems);
  }, []);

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

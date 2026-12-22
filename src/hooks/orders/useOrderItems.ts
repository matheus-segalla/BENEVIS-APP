
import { useState, useEffect, useMemo, useCallback } from "react";
import { toast } from "sonner";
import type { OrderItem } from "@/types/orders";
import { removeDuplicateItems, validateOrderItems } from "@/utils/orderItemsValidation";
import { calculateItemSubtotal, roundQuantity, sumCurrency } from "@/lib/money";

export const useOrderItems = (initialItems: OrderItem[] = []) => {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [total, setTotal] = useState(0);

  // Memoize and clean initial items to prevent duplicates
  const cleanedInitialItems = useMemo(() => {
    const cleaned = removeDuplicateItems(initialItems);
    
    // Log if duplicates were found and removed
    if (cleaned.length !== initialItems.length) {
      console.warn(`useOrderItems: Removed ${initialItems.length - cleaned.length} duplicate items from initialItems`);
    }
    
    return cleaned;
  }, [JSON.stringify(initialItems)]);

  // Reset items when initialItems change, ensuring no duplicates
  useEffect(() => {
    if (JSON.stringify(cleanedInitialItems) !== JSON.stringify(items)) {
      console.log("useOrderItems: Atualizando itens com base nos initialItems limpos");
      setItems(cleanedInitialItems);
    }
  }, [cleanedInitialItems]);

  // Recalculate total whenever items change
  useEffect(() => {
    const newTotal = sumCurrency(items.map((item) => item.subtotal || 0));
    console.log("useOrderItems: Recalculando total", newTotal, "para", items.length, "itens");
    setTotal(newTotal);
  }, [items]);

  // Add a new item to the list with improved duplicate checking
  const handleAddItem = useCallback((newItem: Omit<OrderItem, "id" | "order_id">) => {
    // Check if product already exists with same observation (not empty)
    const newObservation = newItem.observation?.trim() || '';
    const existingIndex = items.findIndex(item => 
      item.product_id === newItem.product_id && 
      (item.observation?.trim() || '') === newObservation &&
      newObservation !== '' // Only check for duplicates if observation is not empty
    );

    if (existingIndex >= 0 && newObservation !== '') {
      // Product exists with same non-empty observation, ask user what to do
      const shouldCombine = window.confirm(
        "Este produto já foi adicionado com a mesma observação. Deseja aumentar a quantidade do item existente?"
      );

      if (shouldCombine) {
        setItems(prevItems => {
          const updated = [...prevItems];
          const existingItem = updated[existingIndex];
          const newQuantity = roundQuantity(Number(existingItem.quantity) + Number(newItem.quantity));
          const updatedItem = {
            ...existingItem,
            quantity: newQuantity,
            subtotal: calculateItemSubtotal(newQuantity, existingItem.unit_price),
          };
          updated[existingIndex] = updatedItem;

          console.log("useOrderItems: Consolidando item existente", updatedItem);
          toast.success("Quantidade do item existente foi aumentada");
          return updated;
        });
        return true;
      } else {
        // User chose not to combine, don't add
        toast.info("Item não foi adicionado para evitar duplicação");
        return false;
      }
    }

    // Add new item normally (allows same product with different observations or empty observations)
    const itemWithId = {
      ...newItem,
      id: crypto.randomUUID(),
    } as OrderItem;
    
    console.log("useOrderItems: Adicionando novo item", itemWithId);
    
    setItems(prevItems => [...prevItems, itemWithId]);
    toast.success("Item adicionado ao pedido");
    return true;
  }, [items]);

  // Remove an item from the list
  const handleRemoveItem = useCallback((index: number) => {
    console.log("useOrderItems: Removendo item do índice", index);
    
    setItems(prevItems => {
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
    
    setItems(prevItems => {
      const updated = [...prevItems];
      const item = { ...updated[index], ...updatedFields };
      
      // Recalculate subtotal if quantity or price was updated
      if ('quantity' in updatedFields || 'unit_price' in updatedFields) {
        item.subtotal = calculateItemSubtotal(item.quantity, item.unit_price);
      }
      
      updated[index] = item;
      return updated;
    });
    
    return true;
  }, []);

  // Reset items to initial state or empty array with duplicate removal
  const resetItems = useCallback((newInitialItems: OrderItem[] = []) => {
    const cleanedItems = removeDuplicateItems(newInitialItems);
    console.log("useOrderItems: Resetando itens para", cleanedItems.length, "itens limpos");
    setItems(cleanedItems);
  }, []);

  // Validate current items for duplicates
  const validateItems = useCallback(() => {
    const validation = validateOrderItems(items);
    
    if (!validation.isValid) {
      console.error("useOrderItems: Itens inválidos detectados:", validation.errors);
      validation.errors.forEach(error => toast.error(error));
    }
    
    return validation.isValid;
  }, [items]);

  return {
    items,
    total,
    addItem: handleAddItem,
    removeItem: handleRemoveItem,
    updateItem: handleUpdateItem,
    resetItems,
    setItems,
    validateItems
  };
};

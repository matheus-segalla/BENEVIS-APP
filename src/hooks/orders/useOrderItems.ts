
import { useState, useEffect } from "react";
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

  // Effect to reset items when initialItems change (e.g., when a different order is edited)
  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const handleAddItem = (newItem: Omit<OrderItem, "id">) => {
    try {
      console.log("Adding new item:", newItem);
      
      const itemWithId = {
        ...newItem,
        id: crypto.randomUUID(),
      } as OrderItem;
      
      setItems((prevItems) => [...prevItems, itemWithId]);
      toast.success("Item adicionado ao pedido");
      return true;
    } catch (error) {
      console.error("Error adding item:", error);
      toast.error("Erro ao adicionar item");
      return false;
    }
  };

  const handleRemoveItem = (index: number) => {
    try {
      console.log("Removing item at index:", index);
      if (index < 0 || index >= items.length) {
        console.error("Invalid index for removal:", index);
        return false;
      }
      
      const updatedItems = [...items.slice(0, index), ...items.slice(index + 1)];
      setItems(updatedItems);
      toast.success("Item removido da lista");
      return true;
    } catch (error) {
      console.error("Error removing item:", error);
      toast.error("Erro ao remover item");
      return false;
    }
  };

  const handleUpdateItem = (index: number, updatedFields: Partial<OrderItem>) => {
    try {
      console.log("Updating item at index:", index, "with:", updatedFields);
      if (index < 0 || index >= items.length) {
        console.error("Invalid index for update:", index);
        return;
      }
      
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
    } catch (error) {
      console.error("Error updating item:", error);
      toast.error("Erro ao atualizar item");
    }
  };

  // Reset items to initial state or empty array
  const resetItems = (newInitialItems: OrderItem[] = []) => {
    console.log("Resetting items to:", newInitialItems);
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

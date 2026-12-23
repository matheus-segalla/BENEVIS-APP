
import type { OrderItem } from "@/types/orders";
import { calculateItemSubtotal, roundQuantity } from "@/lib/money";

export const removeDuplicateItems = (items: OrderItem[]): OrderItem[] => {
  const seen = new Set<string>();
  const uniqueItems: OrderItem[] = [];
  
  for (const item of items) {
    // Create a unique key based on product_id and observation
    // Treat empty/null observations as unique by adding item index or timestamp
    const observationKey = item.observation?.trim() || `empty_${Math.random()}`;
    const key = `${item.product_id}-${observationKey}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      uniqueItems.push(item);
    } else {
      console.warn(`Duplicate item detected and removed: ${key}`, item);
    }
  }
  
  return uniqueItems;
};

export const validateOrderItems = (items: OrderItem[]): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Check for duplicates by product_id and observation
  const itemMap = new Map<string, number>();
  
  items.forEach((item, index) => {
    // Only consider items with identical product_id AND identical observation as duplicates
    // Empty observations are treated as unique
    const observationKey = item.observation?.trim() || `empty_${index}`;
    const key = `${item.product_id}-${observationKey}`;
    
    if (itemMap.has(key)) {
      errors.push(`Item duplicado encontrado no índice ${index}: mesmo produto com mesma observação`);
    } else {
      itemMap.set(key, index);
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const consolidateItems = (items: OrderItem[]): OrderItem[] => {
  const consolidated = new Map<string, OrderItem>();
  
  items.forEach((item, index) => {
    // Only consolidate items with same product_id AND same observation
    // Empty observations are treated as unique
    const observationKey = item.observation?.trim() || `empty_${index}`;
    const key = `${item.product_id}-${observationKey}`;
    
    if (consolidated.has(key)) {
      const existing = consolidated.get(key)!;
      existing.quantity = roundQuantity(Number(existing.quantity) + Number(item.quantity));
      existing.subtotal = calculateItemSubtotal(existing.quantity, Number(existing.unit_price));
    } else {
      consolidated.set(key, { ...item });
    }
  });
  
  return Array.from(consolidated.values());
};

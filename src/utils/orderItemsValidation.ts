
import type { OrderItem } from "@/types/orders";

export const removeDuplicateItems = (items: OrderItem[]): OrderItem[] => {
  const seen = new Set<string>();
  const uniqueItems: OrderItem[] = [];
  
  for (const item of items) {
    // Create a unique key based on product_id and observation
    const key = `${item.product_id}-${item.observation || ''}`;
    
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
    const key = `${item.product_id}-${item.observation || ''}`;
    
    if (itemMap.has(key)) {
      errors.push(`Item duplicado encontrado no índice ${index}: mesmo produto${item.observation ? ' com mesma observação' : ''}`);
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
  
  items.forEach(item => {
    const key = `${item.product_id}-${item.observation || ''}`;
    
    if (consolidated.has(key)) {
      const existing = consolidated.get(key)!;
      existing.quantity = Number(existing.quantity) + Number(item.quantity);
      existing.subtotal = Number(existing.unit_price) * Number(existing.quantity);
    } else {
      consolidated.set(key, { ...item });
    }
  });
  
  return Array.from(consolidated.values());
};

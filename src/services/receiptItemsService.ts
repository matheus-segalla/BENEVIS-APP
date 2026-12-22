
import { toast } from "sonner";
import type { ReceiptItem } from "@/types/receipts";
import { calculateItemSubtotal } from "@/lib/money";

/**
 * Calculates the subtotal for a receipt item
 */
export function calculateSubtotal(quantity: number, unitPrice: number): number {
  return calculateItemSubtotal(quantity, unitPrice);
}

/**
 * Creates a new receipt item with a unique ID
 */
export function createReceiptItem(newItem: Omit<ReceiptItem, "id">): ReceiptItem {
  const itemWithId = {
    ...newItem,
    id: crypto.randomUUID(),
  } as ReceiptItem;
  
  toast.success("Item adicionado ao recibo");
  return itemWithId;
}

/**
 * Updates a receipt item with new fields and recalculates subtotal if needed
 */
export function updateReceiptItem(
  item: ReceiptItem, 
  updatedFields: Partial<ReceiptItem>
): ReceiptItem {
  const updatedItem = { ...item, ...updatedFields };
  
  // Recalculate subtotal if quantity or price changes
  if ('quantity' in updatedFields || 'unit_price' in updatedFields) {
    updatedItem.subtotal = calculateSubtotal(updatedItem.quantity, updatedItem.unit_price);
  }
  
  return updatedItem;
}

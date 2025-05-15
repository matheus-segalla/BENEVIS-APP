
import type { Receipt } from "@/types/receipts";

export function normalizeReceipt(receipt: any): Receipt {
  return {
    ...receipt,
    receipt_date: new Date(receipt.receipt_date),
    created_at: receipt.created_at ? new Date(receipt.created_at) : undefined,
    items: receipt.items || [],
    total: Number(receipt.total),
    client_name: receipt.client_name || '',
    client_phone: receipt.client_phone || '',
    client_address: receipt.client_address || '',
    observation: receipt.observation || ''
  };
}

export function normalizeReceiptItem(item: any) {
  return {
    ...item,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    subtotal: Number(item.subtotal),
    observation: item.observation || ''
  };
}

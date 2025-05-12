
import type { Receipt } from "@/types/receipts";

export function normalizeReceipt(receipt: any): Receipt {
  return {
    ...receipt,
    client_name: receipt.client_name || "",
    client_phone: receipt.client_phone || "",
    client_address: receipt.client_address || "",
    receipt_date: receipt.receipt_date ? new Date(receipt.receipt_date) : new Date(),
    items: receipt.items || [],
    observation: receipt.observation || "",
  };
}

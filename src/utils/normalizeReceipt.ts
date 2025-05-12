
import type { Receipt } from "@/types/receipts";

export function normalizeReceipt(receipt: any): Receipt {
  return {
    ...receipt,
    receipt_date: receipt.receipt_date ? new Date(receipt.receipt_date) : new Date(),
    items: receipt.items || [],
    observation: receipt.observation || "",
  };
}

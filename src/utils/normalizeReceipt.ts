
import type { Receipt, ReceiptItem } from "@/types/receipts";

type RawReceipt = Omit<Receipt, "receipt_date" | "created_at" | "items" | "total"> & {
  receipt_date: string | Date;
  created_at?: string | Date | null;
  items?: ReceiptItem[];
  total: number | string;
};

type RawReceiptItem = Omit<ReceiptItem, "quantity" | "unit_price" | "subtotal" | "created_at"> & {
  quantity: number | string;
  unit_price: number | string;
  subtotal: number | string;
  created_at?: string | Date | null;
};

export function normalizeReceipt(receipt: RawReceipt): Receipt {
  return {
    ...receipt,
    receipt_date: new Date(receipt.receipt_date),
    created_at: receipt.created_at ? new Date(receipt.created_at) : undefined,
    items: receipt.items || [],
    total: Number(receipt.total),
  };
}

export function normalizeReceiptItem<T extends RawReceiptItem>(item: T): Omit<T, "quantity" | "unit_price" | "subtotal" | "created_at"> & ReceiptItem {
  return {
    ...item,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    subtotal: Number(item.subtotal),
    created_at: item.created_at ? new Date(item.created_at) : undefined,
  };
}

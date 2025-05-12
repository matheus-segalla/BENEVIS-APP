
import { supabase } from "@/integrations/supabase/client";
import type { Receipt } from "@/types/receipts";
import { normalizeReceipt, normalizeReceiptItem } from "@/utils/normalizeReceipt";
import { toast } from "@/components/ui/sonner";

/**
 * Fetches all receipts from the database
 * 
 * NOTE: Functionality temporarily disabled due to type issues with Supabase
 */
export async function fetchReceipts(): Promise<Receipt[]> {
  console.log("Receipt functionality temporarily disabled");
  // Return empty array instead of trying to fetch from Supabase
  return [];
}

/**
 * Fetches a receipt with its items from the database
 * 
 * NOTE: Functionality temporarily disabled due to type issues with Supabase
 */
export async function fetchReceiptWithItems(receiptId: string): Promise<Receipt | null> {
  console.log("Receipt functionality temporarily disabled");
  // Return null instead of trying to fetch from Supabase
  return null;
}

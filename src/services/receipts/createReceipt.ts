
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";
import { normalizeReceipt } from "@/utils/normalizeReceipt";
import { toast } from "@/components/ui/sonner";

/**
 * Creates a new receipt in the database
 * 
 * NOTE: Functionality temporarily disabled due to type issues with Supabase
 */
export async function createReceipt(
  receipt: NewReceipt, 
  items: Omit<ReceiptItem, "receipt_id" | "id">[]
): Promise<Receipt | null> {
  console.log("Receipt functionality temporarily disabled");
  // Return null instead of trying to create in Supabase
  return null;
}

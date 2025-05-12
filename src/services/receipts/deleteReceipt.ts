
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

/**
 * Deletes a receipt from the database
 * 
 * NOTE: Functionality temporarily disabled due to type issues with Supabase
 */
export async function deleteReceipt(receiptId: string): Promise<boolean> {
  console.log("Receipt functionality temporarily disabled");
  // Return false instead of trying to delete from Supabase
  return false;
}

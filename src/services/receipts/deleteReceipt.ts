
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

/**
 * Deletes a receipt from the database
 */
export async function deleteReceipt(receiptId: string): Promise<boolean> {
  try {
    // First delete the related items (they have a foreign key constraint)
    const { error: itemsError } = await supabase
      .from("receipt_items")
      .delete()
      .eq("receipt_id", receiptId);

    if (itemsError) {
      console.error("Error deleting receipt items:", itemsError);
      toast.error("Erro ao excluir itens do recibo");
      return false;
    }

    // Then delete the receipt
    const { error: receiptError } = await supabase
      .from("receipts")
      .delete()
      .eq("id", receiptId);

    if (receiptError) {
      console.error("Error deleting receipt:", receiptError);
      toast.error("Erro ao excluir recibo");
      return false;
    }

    toast.success("Recibo excluído com sucesso!");
    return true;
  } catch (error) {
    console.error("Error deleting receipt:", error);
    toast.error("Erro ao excluir recibo");
    return false;
  }
}

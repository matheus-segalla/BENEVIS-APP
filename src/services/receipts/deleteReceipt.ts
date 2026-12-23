
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

/**
 * Deletes a receipt from the database
 */
export async function deleteReceipt(receiptId: string): Promise<boolean> {
  try {
    const { error: receiptError } = await supabase.rpc("delete_receipt_atomic", {
      p_receipt_id: receiptId,
    });

    if (receiptError) {
      console.error("Error deleting receipt:", receiptError);
      toast.error("Erro ao excluir recibo", {
        description: receiptError.message,
      });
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

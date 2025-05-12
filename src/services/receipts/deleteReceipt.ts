
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

/**
 * Deletes a receipt from the database
 */
export async function deleteReceipt(receiptId: string): Promise<boolean> {
  try {
    // Delete receipt (items will cascade delete due to foreign key constraint)
    const { error } = await supabase
      .from('receipts' as any)
      .delete()
      .eq('id', receiptId);
    
    if (error) {
      console.error('Error deleting receipt:', error);
      toast.error('Erro ao excluir recibo');
      return false;
    }
    
    toast.success('Recibo excluído com sucesso');
    return true;
  } catch (error) {
    console.error('Error deleting receipt:', error);
    toast.error('Erro ao excluir recibo');
    return false;
  }
}

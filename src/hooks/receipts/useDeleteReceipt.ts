
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Receipt } from "@/types/receipts";

export const useDeleteReceipt = (
  receipts: Receipt[],
  setReceipts: (receipts: Receipt[]) => void
) => {
  const deleteReceipt = async (id: string): Promise<boolean> => {
    try {
      console.log("Excluindo recibo:", id);
      
      // A exclusão dos itens é automática pelo CASCADE
      // Use type casting to resolve TypeScript error
      const { error } = await supabase
        .from('receipts')
        .delete()
        .eq('id', id);

      if (error) {
        console.error("Erro ao excluir recibo:", error);
        toast.error("Erro ao excluir recibo");
        return false;
      }

      // Atualizar estado local
      setReceipts(receipts.filter(receipt => receipt.id !== id));
      toast.success("Recibo excluído com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro ao excluir recibo:", error);
      toast.error("Erro ao excluir recibo");
      return false;
    }
  };

  return { deleteReceipt };
};

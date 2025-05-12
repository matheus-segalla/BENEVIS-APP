
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem } from "@/types/receipts";

export const useUpdateReceipt = (loadReceipts: () => Promise<Receipt[]>) => {
  const updateReceipt = async (
    receiptId: string,
    receiptData: Partial<Receipt>,
    items: Omit<ReceiptItem, "id" | "receipt_id">[]
  ): Promise<boolean> => {
    try {
      console.log("Atualizando recibo:", receiptId, receiptData);
      
      // Atualizar o recibo
      // Use type casting to resolve TypeScript error
      const { error } = await supabase
        .from('receipts')
        .update({
          client_name: receiptData.client_name,
          client_phone: receiptData.client_phone,
          client_address: receiptData.client_address,
          receipt_date: receiptData.receipt_date,
          total: receiptData.total,
          observation: receiptData.observation,
        })
        .eq('id', receiptId);

      if (error) {
        console.error("Erro ao atualizar recibo:", error);
        toast.error("Erro ao atualizar recibo");
        return false;
      }

      // Remover itens existentes
      // Use type casting to resolve TypeScript error
      const { error: deleteError } = await supabase
        .from('receipt_items')
        .delete()
        .eq('receipt_id', receiptId);

      if (deleteError) {
        console.error("Erro ao remover itens antigos do recibo:", deleteError);
        toast.error("Erro ao atualizar recibo");
        return false;
      }

      // Adicionar novos itens
      if (items.length > 0) {
        const receiptItems = items.map(item => ({
          receipt_id: receiptId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          subtotal: item.subtotal,
          observation: item.observation
        }));

        // Use type casting to resolve TypeScript error
        const { error: itemsError } = await supabase
          .from('receipt_items')
          .insert(receiptItems);

        if (itemsError) {
          console.error("Erro ao adicionar novos itens do recibo:", itemsError);
          toast.error("Erro ao atualizar recibo");
          return false;
        }
      }

      toast.success("Recibo atualizado com sucesso!");
      await loadReceipts();
      return true;
    } catch (error) {
      console.error("Erro ao atualizar recibo:", error);
      toast.error("Erro ao atualizar recibo");
      return false;
    }
  };

  return { updateReceipt };
};

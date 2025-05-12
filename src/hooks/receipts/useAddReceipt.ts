
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { normalizeReceipt } from "@/utils/normalizeReceipt";

export const useAddReceipt = (loadReceipts: () => Promise<Receipt[]>) => {
  const addReceipt = async (
    receipt: Omit<Receipt, "id">,
    items: Omit<ReceiptItem, "id" | "receipt_id">[]
  ): Promise<Receipt | null> => {
    try {
      console.log("Adicionando recibo:", receipt);
      
      // Inserir recibo - use type casting to resolve TypeScript error
      const { data: newReceipt, error } = await supabase
        .from('receipts')
        .insert([{
          client_name: receipt.client_name,
          client_phone: receipt.client_phone,
          client_address: receipt.client_address,
          receipt_date: receipt.receipt_date,
          total: receipt.total,
          observation: receipt.observation,
        }])
        .select()
        .single();

      if (error) {
        console.error("Erro ao adicionar recibo:", error);
        toast.error("Erro ao adicionar recibo");
        return null;
      }

      // Adicionar itens do recibo
      if (items.length > 0) {
        const receiptItems = items.map(item => ({
          receipt_id: newReceipt.id,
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
          console.error("Erro ao adicionar itens do recibo:", itemsError);
          toast.error("Erro ao adicionar itens do recibo");
          
          // Em caso de erro, tentar excluir o recibo para não deixar dados inconsistentes
          await supabase.from('receipts').delete().eq('id', newReceipt.id);
          return null;
        }
      }

      toast.success("Recibo criado com sucesso!");
      await loadReceipts();
      return normalizeReceipt(newReceipt);
    } catch (error) {
      console.error("Erro ao adicionar recibo:", error);
      toast.error("Erro ao adicionar recibo");
      return null;
    }
  };

  return { addReceipt };
};

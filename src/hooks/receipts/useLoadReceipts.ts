
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Receipt } from "@/types/receipts";
import { normalizeReceipt } from "@/utils/normalizeReceipt";

export const useLoadReceipts = () => {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadReceipts = async (): Promise<Receipt[]> => {
    setIsLoading(true);
    try {
      console.log("Carregando recibos do banco de dados...");
      // Use 'from' with the correct type assertion
      const { data: receiptsData, error } = await supabase
        .from('receipts')
        .select()
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao carregar recibos:', error);
        toast.error('Erro ao carregar recibos');
        return [];
      }

      if (receiptsData) {
        console.log(`${receiptsData.length} recibos encontrados.`);
        
        // Carregar os itens para cada recibo
        const receiptsWithItems = await Promise.all(receiptsData.map(async (receipt) => {
          // Use 'from' with the correct type assertion
          const { data: items, error: itemsError } = await supabase
            .from('receipt_items')
            .select(`
              *,
              product:product_id (
                id, name, unit, price
              )
            `)
            .eq('receipt_id', receipt.id);

          if (itemsError) {
            console.error(`Erro ao carregar itens para recibo ${receipt.id}:`, itemsError);
            return normalizeReceipt(receipt);
          }

          return normalizeReceipt({ ...receipt, items });
        }));

        setReceipts(receiptsWithItems);
        return receiptsWithItems;
      }
      return [];
    } catch (error) {
      console.error('Erro ao carregar recibos:', error);
      toast.error('Erro ao carregar recibos');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return {
    receipts,
    setReceipts,
    loadReceipts,
    isLoading,
  };
};

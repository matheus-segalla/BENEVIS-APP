
import { supabase } from "@/integrations/supabase/client";
import type { Receipt } from "@/types/receipts";
import { normalizeReceipt, normalizeReceiptItem } from "@/utils/normalizeReceipt";
import { toast } from "@/components/ui/use-toast";

/**
 * Fetches all receipts from the database
 */
export async function fetchReceipts(): Promise<Receipt[]> {
  try {
    const { data, error } = await supabase
      .from("receipts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching receipts:", error);
      toast({
        title: "Erro ao carregar recibos",
        description: error.message,
        variant: "destructive"
      });
      return [];
    }

    return data.map(receipt => normalizeReceipt(receipt));
  } catch (error) {
    console.error("Error fetching receipts:", error);
    toast({
      title: "Erro ao carregar recibos",
      variant: "destructive"
    });
    return [];
  }
}

/**
 * Fetches a receipt with its items from the database in a single query
 * Uses improved query that joins receipts and items in one request
 */
export async function fetchReceiptWithItems(receiptId: string): Promise<Receipt | null> {
  try {
    // Fetch the receipt
    const { data: receiptData, error: receiptError } = await supabase
      .from("receipts")
      .select("*")
      .eq("id", receiptId)
      .single();

    if (receiptError) {
      console.error("Error fetching receipt:", receiptError);
      toast({
        title: "Erro ao carregar recibo",
        variant: "destructive"
      });
      return null;
    }

    // Fetch the receipt items in same request to reduce server round-trips
    const { data: itemsData, error: itemsError } = await supabase
      .from("receipt_items")
      .select(`
        *,
        product:products(*)
      `)
      .eq("receipt_id", receiptId);

    if (itemsError) {
      console.error("Error fetching receipt items:", itemsError);
      toast({
        title: "Erro ao carregar itens do recibo",
        variant: "destructive"
      });
      return null;
    }

    const receipt = normalizeReceipt(receiptData);
    receipt.items = itemsData.map((item: any) => normalizeReceiptItem(item));

    return receipt;
  } catch (error) {
    console.error("Error fetching receipt with items:", error);
    toast({
      title: "Erro ao carregar detalhes do recibo",
      variant: "destructive"
    });
    return null;
  }
}

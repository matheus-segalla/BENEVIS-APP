
import { supabase } from "@/integrations/supabase/client";
import type { Receipt } from "@/types/receipts";
import { normalizeReceipt, normalizeReceiptItem } from "@/utils/normalizeReceipt";
import { toast } from "@/components/ui/sonner";

/**
 * Fetches all receipts from the database
 */
export async function fetchReceipts(): Promise<Receipt[]> {
  try {
    console.log("Loading receipts...");
    // We need to use 'as any' temporarily because the TypeScript types don't match the actual database structure
    const { data, error } = await supabase
      .from('receipts' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading receipts:', error);
      toast.error('Erro ao carregar recibos');
      return [];
    }

    if (data) {
      console.log(`${data.length} receipts loaded`);
      return data.map(normalizeReceipt);
    }
    
    return [];
  } catch (error) {
    console.error('Error loading receipts:', error);
    toast.error('Erro ao carregar recibos');
    return [];
  }
}

/**
 * Fetches a receipt with its items from the database
 */
export async function fetchReceiptWithItems(receiptId: string): Promise<Receipt | null> {
  try {
    // Get receipt data
    const { data: receiptData, error: receiptError } = await supabase
      .from('receipts' as any)
      .select('*')
      .eq('id', receiptId)
      .single();
    
    if (receiptError || !receiptData) {
      console.error('Error loading receipt:', receiptError);
      toast.error('Erro ao carregar recibo');
      return null;
    }
    
    // Get receipt items
    const { data: itemsData, error: itemsError } = await supabase
      .from('receipt_items' as any)
      .select('*, product:products(*)')
      .eq('receipt_id', receiptId);
    
    if (itemsError) {
      console.error('Error loading receipt items:', itemsError);
    }
    
    const receipt = normalizeReceipt(receiptData);
    receipt.items = itemsData ? itemsData.map(normalizeReceiptItem) : [];
    
    return receipt;
  } catch (error) {
    console.error('Error loading receipt with items:', error);
    toast.error('Erro ao carregar detalhes do recibo');
    return null;
  }
}

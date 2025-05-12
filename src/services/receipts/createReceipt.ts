
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";
import { normalizeReceipt } from "@/utils/normalizeReceipt";
import { toast } from "@/components/ui/sonner";

/**
 * Creates a new receipt in the database
 */
export async function createReceipt(
  receipt: NewReceipt, 
  items: Omit<ReceiptItem, "receipt_id" | "id">[]
): Promise<Receipt | null> {
  try {
    // Insert receipt
    const { data: receiptData, error: receiptError } = await supabase
      .from('receipts' as any)
      .insert([{
        client_name: receipt.client_name,
        client_phone: receipt.client_phone,
        client_address: receipt.client_address,
        receipt_date: receipt.receipt_date,
        total: receipt.total,
        observation: receipt.observation
      }])
      .select()
      .single();
    
    if (receiptError || !receiptData) {
      console.error('Error adding receipt:', receiptError);
      toast.error('Erro ao criar recibo');
      return null;
    }
    
    // Use a proper type assertion to ensure TypeScript recognizes the id property
    const receiptId = (receiptData as any).id;
    if (!receiptId) {
      console.error('Receipt created but no ID returned');
      toast.error('Erro ao criar recibo: ID inválido');
      return null;
    }
    
    // Insert receipt items
    if (items.length > 0) {
      const itemsToInsert = items.map(item => ({
        receipt_id: receiptId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
        observation: item.observation
      }));
      
      const { error: itemsError } = await supabase
        .from('receipt_items' as any)
        .insert(itemsToInsert as any);
      
      if (itemsError) {
        console.error('Error adding receipt items:', itemsError);
        toast.error('Erro ao adicionar itens ao recibo');
        // Consider deleting the receipt if items failed
      }
    }
    
    const newReceipt = normalizeReceipt(receiptData);
    newReceipt.items = items as ReceiptItem[];
    
    toast.success('Recibo criado com sucesso');
    return newReceipt;
  } catch (error) {
    console.error('Error adding receipt:', error);
    toast.error('Erro ao criar recibo');
    return null;
  }
}

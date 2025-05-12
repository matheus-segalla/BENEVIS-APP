
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { toast } from "@/components/ui/sonner";

/**
 * Updates an existing receipt in the database
 */
export async function updateReceipt(
  receiptId: string, 
  updates: Partial<Receipt>, 
  items: ReceiptItem[]
): Promise<boolean> {
  try {
    // Update receipt
    const { error: receiptError } = await supabase
      .from('receipts' as any)
      .update({
        client_name: updates.client_name,
        client_phone: updates.client_phone,
        client_address: updates.client_address,
        total: updates.total,
        observation: updates.observation
      })
      .eq('id', receiptId);
    
    if (receiptError) {
      console.error('Error updating receipt:', receiptError);
      toast.error('Erro ao atualizar recibo');
      return false;
    }
    
    // Delete existing items and insert new ones
    const { error: deleteError } = await supabase
      .from('receipt_items' as any)
      .delete()
      .eq('receipt_id', receiptId);
    
    if (deleteError) {
      console.error('Error deleting receipt items:', deleteError);
      toast.error('Erro ao atualizar itens do recibo');
      return false;
    }
    
    // Insert updated items
    if (items.length > 0) {
      const itemsToInsert = items.map(item => ({
        receipt_id: receiptId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
        observation: item.observation
      }));
      
      const { error: insertError } = await supabase
        .from('receipt_items' as any)
        .insert(itemsToInsert as any);
      
      if (insertError) {
        console.error('Error inserting updated receipt items:', insertError);
        toast.error('Erro ao atualizar itens do recibo');
        return false;
      }
    }
    
    toast.success('Recibo atualizado com sucesso');
    return true;
  } catch (error) {
    console.error('Error updating receipt:', error);
    toast.error('Erro ao atualizar recibo');
    return false;
  }
}

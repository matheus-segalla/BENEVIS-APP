
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { toast } from "sonner";

/**
 * Updates an existing receipt in the database
 */
export async function updateReceipt(
  receiptId: string, 
  updates: Partial<Receipt>, 
  items: ReceiptItem[]
): Promise<boolean> {
  try {
    // Enhanced seller validation with detailed logging
    if (!updates.seller) {
      console.error("Receipt update failed: No seller selected", {
        receiptId,
        updates
      });
      toast.error("Selecione um vendedor", {
        description: "É necessário selecionar um vendedor para atualizar o recibo"
      });
      return false;
    }
    
    console.log("Updating receipt with ID:", receiptId, {
      clientName: updates.client_name,
      total: updates.total,
      items: items.length,
      seller: updates.seller
    });
    
    // Update receipt
    const { error: receiptError } = await supabase
      .from("receipts")
      .update({
        client_name: updates.client_name,
        client_phone: updates.client_phone,
        client_address: updates.client_address,
        total: updates.total,
        discount: updates.discount || null,
        observation: updates.observation,
        seller: updates.seller // Use selected seller
      })
      .eq("id", receiptId);

    if (receiptError) {
      console.error("Error updating receipt:", receiptError);
      toast.error("Erro ao atualizar recibo", {
        description: receiptError.message
      });
      return false;
    }

    console.log("Receipt updated successfully with seller:", updates.seller);

    // Delete existing items and re-insert them
    const { error: deleteError } = await supabase
      .from("receipt_items")
      .delete()
      .eq("receipt_id", receiptId);

    if (deleteError) {
      console.error("Error deleting receipt items:", deleteError);
      toast.error("Erro ao atualizar itens do recibo");
      return false;
    }

    // Insert updated items
    if (items.length > 0) {
      const receiptItems = items.map(item => ({
        receipt_id: receiptId,
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.subtotal,
        observation: item.observation
      }));

      const { error: itemsError } = await supabase
        .from("receipt_items")
        .insert(receiptItems);

      if (itemsError) {
        console.error("Error updating receipt items:", itemsError);
        toast.error("Erro ao atualizar itens do recibo");
        return false;
      }
      
      console.log(`Updated ${items.length} items for receipt ${receiptId}`);
    }

    toast.success("Recibo atualizado com sucesso!");
    return true;
  } catch (error) {
    console.error("Error updating receipt:", error);
    toast.error("Erro ao atualizar recibo");
    return false;
  }
}

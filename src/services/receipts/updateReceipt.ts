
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
    
    const receiptItems = items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: item.subtotal,
      observation: item.observation ?? null,
    }));

    const { error: receiptError } = await supabase.rpc("update_receipt_with_items", {
      p_receipt_id: receiptId,
      p_client_name: updates.client_name ?? null,
      p_client_phone: updates.client_phone ?? null,
      p_client_address: updates.client_address ?? null,
      p_total: updates.total ?? 0,
      p_discount: updates.discount || null,
      p_observation: updates.observation ?? null,
      p_seller: updates.seller,
      p_items: receiptItems,
    });

    if (receiptError) {
      console.error("Error updating receipt:", receiptError);
      toast.error("Erro ao atualizar recibo", {
        description: receiptError.message
      });
      return false;
    }

    toast.success("Recibo atualizado com sucesso!");
    return true;
  } catch (error) {
    console.error("Error updating receipt:", error);
    toast.error("Erro ao atualizar recibo");
    return false;
  }
}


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
    // Validate seller is set
    if (!receipt.seller) {
      toast.error("Selecione um vendedor", {
        description: "É necessário selecionar um vendedor para criar o recibo"
      });
      return null;
    }
    
    // Convert Date object to ISO string for Supabase
    const receiptPayload = {
      client_name: receipt.client_name,
      client_phone: receipt.client_phone,
      client_address: receipt.client_address,
      receipt_date: receipt.receipt_date.toISOString(),
      total: receipt.total,
      discount: receipt.discount || null,
      observation: receipt.observation,
      seller: receipt.seller // Use selected seller
    };

    // Insert the receipt
    const { data: receiptData, error: receiptError } = await supabase
      .from("receipts")
      .insert(receiptPayload)
      .select()
      .single();

    if (receiptError) {
      console.error("Error creating receipt:", receiptError);
      toast.error("Erro ao criar recibo", {
        description: receiptError.message
      });
      return null;
    }

    // Insert receipt items
    if (items.length > 0) {
      const receiptItems = items.map(item => ({
        receipt_id: receiptData.id,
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
        console.error("Error creating receipt items:", itemsError);
        toast.error("Erro ao adicionar itens ao recibo");
        
        // Delete the receipt if items could not be created
        await supabase.from("receipts").delete().eq("id", receiptData.id);
        return null;
      }
    }

    toast.success("Recibo criado com sucesso!");
    return normalizeReceipt(receiptData);
  } catch (error) {
    console.error("Error creating receipt:", error);
    toast.error("Erro ao criar recibo");
    return null;
  }
}

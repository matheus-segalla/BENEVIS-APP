
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem, NewReceipt } from "@/types/receipts";
import { normalizeReceipt } from "@/utils/normalizeReceipt";
import { toast } from "sonner";

/**
 * Creates a new receipt in the database
 */
export async function createReceipt(
  receipt: NewReceipt, 
  items: Omit<ReceiptItem, "receipt_id" | "id">[]
): Promise<Receipt | null> {
  try {
    console.log("=== CREATE RECEIPT SERVICE ===");
    console.log("Receipt data received:", {
      clientName: receipt.client_name,
      clientPhone: receipt.client_phone,
      clientAddress: receipt.client_address,
      observation: receipt.observation,
      seller: receipt.seller,
      total: receipt.total,
      discount: receipt.discount,
      itemsCount: items.length
    });

    // Enhanced seller validation with detailed logging
    if (!receipt.seller) {
      console.error("Receipt creation failed: No seller selected", receipt);
      toast.error("Selecione um vendedor", {
        description: "É necessário selecionar um vendedor para criar o recibo"
      });
      return null;
    }
    
    const receiptDateIso = receipt.receipt_date.toISOString();
    const receiptItems = items.map((item) => ({
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      subtotal: item.subtotal,
      observation: item.observation ?? null,
    }));

    const { data: receiptId, error: receiptError } = await supabase.rpc("create_receipt_with_items", {
      p_client_name: receipt.client_name || null,
      p_client_phone: receipt.client_phone || null,
      p_client_address: receipt.client_address || null,
      p_receipt_date: receiptDateIso,
      p_total: receipt.total,
      p_discount: receipt.discount || null,
      p_observation: receipt.observation || null,
      p_seller: receipt.seller,
      p_items: receiptItems,
    });

    if (receiptError || !receiptId) {
      console.error("Error creating receipt:", receiptError);
      toast.error("Erro ao criar recibo", {
        description: receiptError?.message,
      });
      return null;
    }

    toast.success("Recibo criado com sucesso!");
    const normalizedReceipt = normalizeReceipt({
      id: receiptId,
      client_name: receipt.client_name || null,
      client_phone: receipt.client_phone || null,
      client_address: receipt.client_address || null,
      receipt_date: receiptDateIso,
      total: receipt.total,
      discount: receipt.discount || null,
      observation: receipt.observation || null,
      seller: receipt.seller,
      created_at: new Date().toISOString(),
    });
    
    return normalizedReceipt;
  } catch (error) {
    console.error("Error creating receipt:", error);
    toast.error("Erro ao criar recibo");
    return null;
  }
}

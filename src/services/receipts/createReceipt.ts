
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
    
    // Convert Date object to ISO string for Supabase
    const receiptPayload = {
      client_name: receipt.client_name || null,
      client_phone: receipt.client_phone || null,
      client_address: receipt.client_address || null,
      receipt_date: receipt.receipt_date.toISOString(),
      total: receipt.total,
      discount: receipt.discount || null,
      observation: receipt.observation || null,
      seller: receipt.seller
    };

    console.log("Receipt payload being sent to Supabase:", receiptPayload);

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

    console.log("Receipt created successfully in database:", {
      id: receiptData.id,
      clientName: receiptData.client_name,
      clientPhone: receiptData.client_phone, 
      clientAddress: receiptData.client_address,
      observation: receiptData.observation,
      seller: receiptData.seller
    });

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
      
      console.log(`Added ${items.length} items to receipt ${receiptData.id}`);
    }

    toast.success("Recibo criado com sucesso!");
    const normalizedReceipt = normalizeReceipt(receiptData);
    
    console.log("Normalized receipt being returned:", {
      id: normalizedReceipt.id,
      clientName: normalizedReceipt.client_name,
      clientPhone: normalizedReceipt.client_phone,
      clientAddress: normalizedReceipt.client_address,
      seller: normalizedReceipt.seller
    });
    
    return normalizedReceipt;
  } catch (error) {
    console.error("Error creating receipt:", error);
    toast.error("Erro ao criar recibo");
    return null;
  }
}

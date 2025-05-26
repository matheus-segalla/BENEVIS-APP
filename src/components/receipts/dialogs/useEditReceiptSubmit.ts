
import { toast } from "sonner";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { SellerType } from "@/components/shared/SellerSelect";

type UseEditReceiptSubmitProps = {
  fullReceipt: Receipt | null;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  observation: string;
  seller: SellerType;
  total: number;
  discount: number;
  items: ReceiptItem[];
  updateReceipt: (id: string, updates: any, items: ReceiptItem[]) => Promise<boolean>;
  setIsSubmitting: (value: boolean) => void;
  onClose: () => void;
};

export const useEditReceiptSubmit = ({
  fullReceipt,
  clientName,
  clientPhone,
  clientAddress,
  observation,
  seller,
  total,
  discount,
  items,
  updateReceipt,
  setIsSubmitting,
  onClose
}: UseEditReceiptSubmitProps) => {
  
  const handleSubmit = async (formData: any) => {
    console.log("=== EDIT RECEIPT DIALOG - SUBMIT START ===");
    console.log("Form data received:", formData);
    console.log("Current local client state:", {
      clientName,
      clientPhone,
      clientAddress,
      observation,
      seller
    });
    
    if (!fullReceipt) {
      console.error("Cannot submit: fullReceipt is null");
      return;
    }
    
    // Use local state as the authoritative source for client data
    const finalClientName = clientName || "";
    const finalClientPhone = clientPhone || "";
    const finalClientAddress = clientAddress || "";
    const finalObservation = observation || "";
    const finalSeller = seller;
    
    if (!finalSeller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form submission failed: No seller selected");
      return;
    }
    
    // Build enriched form data with our local client state
    const enrichedFormData = {
      ...formData,
      client_name: finalClientName,
      client_phone: finalClientPhone,
      client_address: finalClientAddress,
      observation: finalObservation,
      seller: finalSeller,
      total: formData.total || (total - discount),
      discount: discount > 0 ? discount : undefined
    };
    
    console.log("Enriched form data being sent to updateReceipt:", {
      client_name: enrichedFormData.client_name,
      client_phone: enrichedFormData.client_phone,
      client_address: enrichedFormData.client_address,
      observation: enrichedFormData.observation,
      seller: enrichedFormData.seller,
      total: enrichedFormData.total,
      discount: enrichedFormData.discount
    });
    
    setIsSubmitting(true);
    try {
      const result = await updateReceipt(fullReceipt.id, enrichedFormData, items);
      if (result) {
        console.log("Receipt updated successfully with client data:", {
          client_name: enrichedFormData.client_name,
          client_phone: enrichedFormData.client_phone,
          client_address: enrichedFormData.client_address,
          seller: enrichedFormData.seller
        });
        onClose();
      } else {
        console.error("Receipt update failed");
      }
    } catch (error) {
      console.error("Exception during receipt update:", error);
      toast.error("Erro ao atualizar recibo");
    } finally {
      setIsSubmitting(false);
    }
  };

  return { handleSubmit };
};

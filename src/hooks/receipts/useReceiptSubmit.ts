
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Receipt, ReceiptItem } from "@/types/receipts";

type ReceiptSubmitOptions = {
  addReceipt: (receipt: Omit<Receipt, "id">, items: Omit<ReceiptItem, "id" | "receipt_id">[]) => Promise<Receipt | null>;
  updateReceipt: (receiptId: string, receiptData: Partial<Receipt>, items: Omit<ReceiptItem, "id" | "receipt_id">[]) => Promise<boolean>;
};

export const useReceiptSubmit = ({ addReceipt, updateReceipt }: ReceiptSubmitOptions) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitReceipt = async (
    formValues: {
      client_name?: string;
      client_phone?: string;
      client_address?: string;
      receipt_date: Date;
      observation?: string;
    },
    items: ReceiptItem[],
    total: number,
    existingReceipt?: Receipt
  ) => {
    if (items.length === 0) {
      toast.error("Adicione pelo menos um item ao recibo");
      return false;
    }

    setIsSubmitting(true);

    try {
      const receiptData: Omit<Receipt, "id"> = {
        client_name: formValues.client_name,
        client_phone: formValues.client_phone,
        client_address: formValues.client_address,
        receipt_date: formValues.receipt_date,
        total,
        observation: formValues.observation
      };

      let success;
      // Make sure we preserve observation when sanitizing items
      const sanitizedItems = items.map(({ id, receipt_id, product, ...rest }) => rest);

      if (existingReceipt?.id) {
        success = await updateReceipt(existingReceipt.id, receiptData, sanitizedItems);
      } else {
        const newReceipt = await addReceipt(receiptData, sanitizedItems);
        success = !!newReceipt;
      }

      if (success) {
        toast.success(existingReceipt?.id ? "Recibo atualizado com sucesso" : "Recibo criado com sucesso");
        return true;
      }
      return false;
    } catch (error) {
      console.error("Erro ao salvar recibo:", error);
      toast.error("Erro ao salvar recibo");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    submitReceipt
  };
};

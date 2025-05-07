
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

export const useAccountDialogs = (account: any, onPaymentSuccess: () => void) => {
  const [isPaymentHistoryOpen, setIsPaymentHistoryOpen] = useState(false);
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

  const handleDeletePayment = async (paymentId: string) => {
    try {
      // Delete the payment from the database
      // Using 'as any' to bypass TypeScript checking until types are updated
      const { error } = await (supabase as any)
        .from("account_payments")
        .delete()
        .eq("id", paymentId);
      
      if (error) {
        console.error("Error deleting payment:", error);
        toast.error("Erro ao excluir o pagamento");
        return;
      }
      
      toast.success("Pagamento excluído com sucesso");
      onPaymentSuccess(); // Refresh the data
    } catch (err) {
      console.error("Unexpected error deleting payment:", err);
      toast.error("Erro inesperado ao excluir pagamento");
    }
  };

  return {
    isPaymentHistoryOpen,
    setIsPaymentHistoryOpen,
    isClearDialogOpen,
    setIsClearDialogOpen,
    handleDeletePayment
  };
};

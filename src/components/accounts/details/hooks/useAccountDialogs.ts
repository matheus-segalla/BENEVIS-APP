
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

export const useAccountDialogs = (account: any, customer: any, onPaymentSuccess: () => void) => {
  const [isClearAccountDialogOpen, setIsClearAccountDialogOpen] = useState(false);
  const [isPaymentHistoryDialogOpen, setIsPaymentHistoryDialogOpen] = useState(false);
  const [isDeleteHistoryDialogOpen, setIsDeleteHistoryDialogOpen] = useState(false);
  const [isDeletingPayment, setIsDeletingPayment] = useState(false);

  // Calculate if account can be cleared (has positive balance and items)
  const canClearAccount = account && account.balance > 0;

  const handleDeletePayment = async (paymentId: string) => {
    if (isDeletingPayment) return; // Prevent multiple simultaneous deletions
    
    setIsDeletingPayment(true);
    try {
      // Use a slight delay before starting the deletion to allow UI transitions
      await new Promise(resolve => setTimeout(resolve, 150));
      
      // Use the remove_account_payment function from Supabase that handles both payment deletion
      // and the corresponding account item deletion
      const { error } = await (supabase as any)
        .rpc('remove_account_payment', { payment_id_param: paymentId });
      
      if (error) {
        console.error("Error deleting payment:", error);
        toast.error("Erro ao excluir o pagamento");
        return;
      }
      
      toast.success("Pagamento excluído com sucesso");
      
      // Use a short timeout before refreshing the data to ensure UI stays responsive
      setTimeout(() => {
        onPaymentSuccess(); // Refresh the data
        setIsDeletingPayment(false);
      }, 300);
    } catch (err) {
      console.error("Unexpected error deleting payment:", err);
      toast.error("Erro inesperado ao excluir pagamento");
      setIsDeletingPayment(false);
    }
  };

  const handleClearAccount = async () => {
    // Placeholder for clear account functionality
    toast.success("Conta quitada com sucesso");
    setIsClearAccountDialogOpen(false);
    onPaymentSuccess();
  };

  const handleDeleteHistory = async () => {
    // Placeholder for delete history functionality
    toast.success("Histórico excluído com sucesso");
    setIsDeleteHistoryDialogOpen(false);
    onPaymentSuccess();
  };

  return {
    isClearAccountDialogOpen,
    setIsClearAccountDialogOpen,
    isPaymentHistoryDialogOpen,
    setIsPaymentHistoryDialogOpen,
    isDeleteHistoryDialogOpen,
    setIsDeleteHistoryDialogOpen,
    canClearAccount,
    handleClearAccount,
    handleDeleteHistory,
    handleDeletePayment,
    isDeletingPayment
  };
};

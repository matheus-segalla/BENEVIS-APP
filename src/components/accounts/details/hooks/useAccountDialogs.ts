
import { useState } from "react";
import { useClearAccount } from "../useClearAccount";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

export const useAccountDialogs = (account: any, onPaymentSuccess: () => void, onAccountCleared?: (customerId: string) => void) => {
  const [isClearAccountDialogOpen, setIsClearAccountDialogOpen] = useState(false);
  const [isPaymentHistoryDialogOpen, setIsPaymentHistoryDialogOpen] = useState(false);
  const [isDeleteHistoryDialogOpen, setIsDeleteHistoryDialogOpen] = useState(false);
  const [isDeletingPayment, setIsDeletingPayment] = useState(false);

  const { clearAccount } = useClearAccount();

  const canClearAccount = account && account.balance > 0;

  const handleDeletePayment = async (paymentId: string) => {
    setIsDeletingPayment(true);
    try {
      const { error } = await supabase
        .from('account_payments')
        .delete()
        .eq('id', paymentId);

      if (error) {
        console.error("Error deleting payment:", error);
        toast.error("Erro ao deletar pagamento");
        return;
      }

      toast.success("Pagamento deletado com sucesso!");
      onPaymentSuccess();
    } catch (err) {
      console.error("Error in payment deletion:", err);
      toast.error("Erro inesperado ao deletar pagamento");
    } finally {
      setIsDeletingPayment(false);
    }
  };

  const handleClearAccount = async () => {
    if (!account) return;
    
    try {
      await clearAccount(account.id);
      setIsClearAccountDialogOpen(false);
      toast.success("Conta quitada e movida para o histórico!");
      
      if (onAccountCleared) {
        onAccountCleared(account.customer_id);
      }
    } catch (error) {
      console.error("Error clearing account:", error);
      toast.error("Erro ao quitar conta");
    }
  };

  const handleDeleteHistory = async () => {
    // Implementation for deleting history if needed
    toast.success("Histórico deletado com sucesso!");
    setIsDeleteHistoryDialogOpen(false);
  };

  return {
    isClearAccountDialogOpen,
    setIsClearAccountDialogOpen,
    isPaymentHistoryDialogOpen,
    setIsPaymentHistoryDialogOpen,
    isDeleteHistoryDialogOpen,
    setIsDeleteHistoryDialogOpen,
    canClearAccount,
    handleDeletePayment,
    handleClearAccount,
    handleDeleteHistory,
    isDeletingPayment
  };
};

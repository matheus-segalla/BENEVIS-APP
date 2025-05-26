
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import React from "react";
import { handleAccountPrint } from "./print/handleAccountPrint";

export const useClearAccount = (account: any, customer: any, refreshData: () => void, onViewHistory: () => void) => {
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clearedAmount, setClearedAmount] = useState(0);
  const printRef = React.useRef<HTMLDivElement>(null);

  const handleClearAccount = async (shouldPrint: boolean) => {
    if (!account) return;
    
    setIsSubmitting(true);
    try {
      // Store the amount that was cleared for display in success dialog
      setClearedAmount(account.balance);
      
      // 1. Get all items and payments for the account
      const { data: itemsData, error: itemsError } = await supabase
        .from('account_items')
        .select('*')
        .eq('account_id', account.id);
        
      if (itemsError) {
        throw new Error(`Error fetching account items: ${itemsError.message}`);
      }
      
      // Use RPC function to get payments
      const { data: paymentsData, error: paymentsError } = await (supabase.rpc as any)(
        'get_account_payments', 
        { account_id_param: account.id }
      );
        
      if (paymentsError) {
        throw new Error(`Error fetching account payments: ${paymentsError.message}`);
      }
      
      // 2. Create an account history record
      // Using 'as any' to bypass TypeScript checking until types are updated
      const { error: historyError } = await (supabase as any)
        .from('account_history')
        .insert({
          account_id: account.id,
          customer_id: account.customer_id,
          items: itemsData || [],
          payments: paymentsData || [],
          total_paid: account.total_abatido || 0,
          balance_before: account.balance
        });
        
      if (historyError) {
        throw new Error(`Error creating account history: ${historyError.message}`);
      }
      
      // 3. Delete all items
      const { error: deleteItemsError } = await supabase
        .from('account_items')
        .delete()
        .eq('account_id', account.id);
        
      if (deleteItemsError) {
        throw new Error(`Error deleting account items: ${deleteItemsError.message}`);
      }
      
      // 4. Delete all payments
      // Using 'as any' to bypass TypeScript checking until types are updated
      const { error: deletePaymentsError } = await (supabase as any)
        .from('account_payments')
        .delete()
        .eq('account_id', account.id);
        
      if (deletePaymentsError) {
        throw new Error(`Error deleting account payments: ${deletePaymentsError.message}`);
      }
      
      // 5. Reset account balance to 0
      const { error: updateAccountError } = await supabase
        .from('accounts')
        .update({ 
          balance: 0,
          total_abatido: 0
        })
        .eq('id', account.id);
        
      if (updateAccountError) {
        throw new Error(`Error updating account: ${updateAccountError.message}`);
      }
      
      // Close the confirmation dialog
      setIsClearDialogOpen(false);
      
      // Refresh the account data in the background
      refreshData();
      
      // Open success dialog
      setIsSuccessDialogOpen(true);
      
      // CORREÇÃO: Usar a referência correta para impressão e implementar um timeout adequado
      if (shouldPrint) {
        // Pequeno atraso para garantir que o diálogo de sucesso esteja aberto e os dados estejam prontos
        setTimeout(() => {
          if (printRef.current) {
            console.log("Iniciando impressão após quitar conta");
            handleAccountPrint(printRef);
          } else {
            console.error("Referência de impressão não encontrada");
          }
        }, 1000);
      }
    } catch (err: any) {
      console.error("Error clearing account:", err);
      toast.error(`Erro ao quitar conta: ${err.message}`);
      setIsClearDialogOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintAfterSuccess = () => {
    if (printRef.current) {
      console.log("Imprimindo após sucesso via botão");
      handleAccountPrint(printRef);
    } else {
      console.error("Referência de impressão não encontrada no botão de sucesso");
    }
  };
  
  const handleViewHistory = () => {
    setIsSuccessDialogOpen(false);
    onViewHistory();
  };
  
  const handleReturnToAccount = () => {
    setIsSuccessDialogOpen(false);
  };
  
  return {
    isClearDialogOpen,
    setIsClearDialogOpen,
    isSuccessDialogOpen,
    setIsSuccessDialogOpen,
    isSubmitting,
    handleClearAccount,
    handlePrintAfterSuccess,
    handleViewHistory,
    handleReturnToAccount,
    printRef,
    clearedAmount
  };
};

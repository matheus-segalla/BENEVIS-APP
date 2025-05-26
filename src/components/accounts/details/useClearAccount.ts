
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
    if (!account || account.balance <= 0) return;
    
    setIsSubmitting(true);
    try {
      const remainingBalance = account.balance;
      setClearedAmount(remainingBalance);
      
      console.log("Iniciando quitação da conta com saldo:", remainingBalance);
      
      // 1. Primeiro, adicionar o pagamento final para quitar a conta
      const { error: paymentError } = await (supabase.rpc as any)(
        'add_account_payment', 
        { 
          account_id_param: account.id, 
          payment_amount: remainingBalance 
        }
      );
      
      if (paymentError) {
        throw new Error(`Erro ao adicionar pagamento de quitação: ${paymentError.message}`);
      }
      
      console.log("Pagamento de quitação adicionado com sucesso");
      
      // 2. Buscar TODAS as movimentações atualizadas (incluindo o pagamento que acabou de ser criado)
      const { data: itemsData, error: itemsError } = await supabase
        .from('account_items')
        .select('*')
        .eq('account_id', account.id);
        
      if (itemsError) {
        throw new Error(`Erro ao buscar itens da conta: ${itemsError.message}`);
      }
      
      // Buscar pagamentos usando a função RPC
      const { data: paymentsData, error: paymentsError } = await (supabase.rpc as any)(
        'get_account_payments', 
        { account_id_param: account.id }
      );
        
      if (paymentsError) {
        throw new Error(`Erro ao buscar pagamentos da conta: ${paymentsError.message}`);
      }
      
      console.log("Movimentações encontradas - Itens:", itemsData?.length, "Pagamentos:", paymentsData?.length);
      
      // 3. Buscar dados atualizados da conta para confirmar saldo zerado
      const { data: updatedAccount, error: accountError } = await supabase
        .from('accounts')
        .select('balance, total_abatido')
        .eq('id', account.id)
        .single();
        
      if (accountError) {
        throw new Error(`Erro ao buscar dados atualizados da conta: ${accountError.message}`);
      }
      
      console.log("Saldo atualizado da conta:", updatedAccount.balance);
      
      // 4. Verificar se o saldo está zerado (ou muito próximo de zero devido a precisão decimal)
      if (Math.abs(updatedAccount.balance) < 0.01) {
        console.log("Saldo zerado, movendo movimentações para histórico");
        
        // 5. Criar registro no histórico da conta
        const { error: historyError } = await (supabase as any)
          .from('account_history')
          .insert({
            account_id: account.id,
            customer_id: account.customer_id,
            items: itemsData || [],
            payments: paymentsData || [],
            total_paid: updatedAccount.total_abatido || 0,
            balance_before: remainingBalance // O saldo antes da quitação
          });
          
        if (historyError) {
          throw new Error(`Erro ao criar histórico da conta: ${historyError.message}`);
        }
        
        console.log("Histórico criado com sucesso");
        
        // 6. Deletar todas as movimentações da conta atual
        const { error: deleteItemsError } = await supabase
          .from('account_items')
          .delete()
          .eq('account_id', account.id);
          
        if (deleteItemsError) {
          throw new Error(`Erro ao deletar itens da conta: ${deleteItemsError.message}`);
        }
        
        // 7. Deletar todos os pagamentos da conta atual
        const { error: deletePaymentsError } = await (supabase as any)
          .from('account_payments')
          .delete()
          .eq('account_id', account.id);
          
        if (deletePaymentsError) {
          throw new Error(`Erro ao deletar pagamentos da conta: ${deletePaymentsError.message}`);
        }
        
        // 8. Garantir que o saldo da conta seja exatamente 0 e resetar total_abatido
        const { error: updateAccountError } = await supabase
          .from('accounts')
          .update({ 
            balance: 0,
            total_abatido: 0
          })
          .eq('id', account.id);
          
        if (updateAccountError) {
          throw new Error(`Erro ao atualizar conta: ${updateAccountError.message}`);
        }
        
        console.log("Conta quitada e movimentações transferidas para histórico");
      }
      
      // Fechar o diálogo de confirmação
      setIsClearDialogOpen(false);
      
      // Atualizar dados na interface
      refreshData();
      
      // Abrir diálogo de sucesso
      setIsSuccessDialogOpen(true);
      
      // Imprimir se solicitado
      if (shouldPrint) {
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
      console.error("Erro ao quitar conta:", err);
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


import React, { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { handleAccountPrint } from "./print/handleAccountPrint";
import { getErrorMessage } from "@/lib/errors";
import type { Database } from "@/integrations/supabase/types";
import type { Customer } from "@/types/models";

type DbAccount = Database["public"]["Tables"]["accounts"]["Row"];

export const useClearAccount = (
  account: DbAccount | null,
  _customer: Customer | null | undefined,
  refreshData: () => void,
  onViewHistory: () => void,
  externalPrintRef?: React.RefObject<HTMLDivElement>
) => {
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clearedAmount, setClearedAmount] = useState(0);
  const internalPrintRef = React.useRef<HTMLDivElement>(null);
  const printRef = externalPrintRef || internalPrintRef;

  const handleClearAccount = async (shouldPrint: boolean) => {
    if (!account) return;
    
    setIsSubmitting(true);
    try {
      setClearedAmount(account.balance);

      // Imprime o extrato completo antes que refreshData zere itens e saldo em tela
      if (shouldPrint && printRef.current) {
        handleAccountPrint(printRef);
      }

      const { error: clearError } = await supabase.rpc("clear_account_atomic", {
        p_account_id: account.id,
      });

      if (clearError) {
        throw new Error(`Error clearing account: ${clearError.message}`);
      }

      setIsClearDialogOpen(false);
      await Promise.resolve(refreshData());
      setIsSuccessDialogOpen(true);
    } catch (err: unknown) {
      console.error("Error clearing account:", err);
      toast.error(`Erro ao quitar conta: ${getErrorMessage(err)}`);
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

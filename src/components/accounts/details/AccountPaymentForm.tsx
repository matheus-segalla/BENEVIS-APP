
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { ArrowDown, History, Printer } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type AccountPaymentFormProps = {
  account: any;
  onPaymentSuccess: () => void;
  onAccountCleared?: (customerId: string) => void;
};

const AccountPaymentForm: React.FC<AccountPaymentFormProps> = ({ 
  account,
  onPaymentSuccess,
  onAccountCleared
}) => {
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showClearConfirmation, setShowClearConfirmation] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<number>(0);
  
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!account) return;
    
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Valor do pagamento inválido");
      return;
    }
    
    // Check if payment will clear the account
    if (amount >= account.balance) {
      setPendingPayment(amount);
      setShowClearConfirmation(true);
      return;
    }
    
    await processPayment(amount);
  };

  const processPayment = async (amount: number) => {
    setIsSubmitting(true);
    
    try {
      const { data, error } = await (supabase.rpc as any)(
        'add_account_payment', 
        { 
          account_id_param: account.id, 
          payment_amount: amount
        }
      );
      
      if (error) {
        console.error("Error adding payment:", error);
        toast.error("Erro ao registrar pagamento");
        return;
      }
      
      // Check if account was cleared (moved to history)
      const { data: accountExists } = await supabase
        .from('accounts')
        .select('id')
        .eq('id', account.id)
        .single();
      
      if (!accountExists) {
        // Account was cleared
        toast.success("Conta quitada e movida para o histórico!");
        setPaymentAmount("");
        
        if (onAccountCleared) {
          onAccountCleared(account.customer_id);
        }
      } else {
        // Normal payment
        toast.success("Pagamento registrado com sucesso!");
        setPaymentAmount("");
        onPaymentSuccess();
      }
      
    } catch (err) {
      console.error("Error in payment submission:", err);
      toast.error("Erro inesperado ao registrar pagamento");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmClearAccount = async () => {
    setShowClearConfirmation(false);
    await processPayment(pendingPayment);
  };

  return (
    <>
      <form onSubmit={handlePaymentSubmit} className="flex flex-col space-y-3">
        <div className="flex space-x-2">
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder="Valor do pagamento"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            className="flex-1"
            disabled={isSubmitting}
          />
          <Button 
            type="submit" 
            disabled={isSubmitting}
            className="gap-1"
          >
            <ArrowDown className="h-4 w-4" />
            {isSubmitting ? "Registrando..." : "Registrar"}
          </Button>
        </div>
        
        {account.balance > 0 && (
          <div className="text-sm text-muted-foreground">
            Saldo atual: <span className="font-medium text-red-600">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(account.balance)}</span>
          </div>
        )}
      </form>

      <AlertDialog open={showClearConfirmation} onOpenChange={setShowClearConfirmation}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Quitar Conta Completamente?</AlertDialogTitle>
            <AlertDialogDescription>
              Este pagamento de {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(pendingPayment)} 
              quitará a conta completamente. A conta será movida para o histórico e não aparecerá mais na lista de contas ativas.
              <br /><br />
              <strong>Deseja continuar?</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClearAccount}>
              Sim, Quitar Conta
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default AccountPaymentForm;

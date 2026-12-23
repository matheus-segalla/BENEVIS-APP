
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowDown } from "lucide-react";
import { parseDecimalInput, roundCurrency } from "@/lib/money";
import type { Database } from "@/integrations/supabase/types";

type AccountPaymentFormProps = {
  account: Database["public"]["Tables"]["accounts"]["Row"] | null;
  onPaymentSuccess: () => void;
};

const AccountPaymentForm: React.FC<AccountPaymentFormProps> = ({ 
  account,
  onPaymentSuccess
}) => {
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!account) return;
    
    const amount = roundCurrency(parseDecimalInput(paymentAmount, 2));
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Valor do pagamento inválido");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase.rpc(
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
      
      toast.success("Pagamento registrado com sucesso!");
      setPaymentAmount("");
      
      // Call the success handler to update both local and parent state
      onPaymentSuccess();
      
    } catch (err) {
      console.error("Error in payment submission:", err);
      toast.error("Erro inesperado ao registrar pagamento");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePaymentSubmit} className="flex flex-col space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="Valor do pagamento (ex: 50,00)"
          value={paymentAmount}
          onChange={(e) => setPaymentAmount(e.target.value)}
          className="flex-1 h-11 sm:h-10 tabular-nums"
          disabled={isSubmitting}
        />
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="gap-1.5 w-full sm:w-auto"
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
  );
};

export default AccountPaymentForm;

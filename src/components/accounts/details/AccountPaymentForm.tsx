
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";

type AccountPaymentFormProps = {
  account: any;
  onPaymentSuccess: () => void;
};

const AccountPaymentForm: React.FC<AccountPaymentFormProps> = ({ 
  account,
  onPaymentSuccess
}) => {
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!account) return;
    
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Valor do pagamento inválido");
      return;
    }
    
    try {
      // Using 'as any' to bypass TypeScript checking for custom RPC function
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
      
      toast.success("Pagamento registrado com sucesso!");
      setPaymentAmount("");
      
      // Call the success handler to update both local and parent state
      onPaymentSuccess();
      
    } catch (err) {
      console.error("Error in payment submission:", err);
      toast.error("Erro inesperado ao registrar pagamento");
    }
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-2">Registrar Pagamento</h3>
      <form onSubmit={handlePaymentSubmit} className="flex space-x-2">
        <Input
          type="number"
          step="0.01"
          min="0"
          placeholder="Valor do pagamento"
          value={paymentAmount}
          onChange={(e) => setPaymentAmount(e.target.value)}
          className="max-w-xs"
        />
        <Button type="submit">Registrar</Button>
      </form>
    </div>
  );
};

export default AccountPaymentForm;

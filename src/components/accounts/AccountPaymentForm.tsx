
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/sonner";

interface AccountPaymentFormProps {
  onMakePayment: (amount: number) => void;
}

const AccountPaymentForm = ({ onMakePayment }: AccountPaymentFormProps) => {
  const [paymentAmount, setPaymentAmount] = useState("");

  const handlePayment = () => {
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Por favor, informe um valor válido");
      return;
    }

    onMakePayment(amount);
    setPaymentAmount("");
  };

  return (
    <div className="p-4 border rounded-md">
      <h4 className="font-medium mb-2">Realizar Pagamento</h4>
      <div className="flex space-x-2">
        <div className="flex-1">
          <Label htmlFor="payment-amount">Valor do Pagamento</Label>
          <Input
            id="payment-amount"
            placeholder="0,00"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value.replace(",", "."))}
            type="number"
            min="0"
            step="0.01"
          />
        </div>
        <Button
          className="self-end"
          onClick={handlePayment}
          disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
        >
          Abater valor
        </Button>
      </div>
    </div>
  );
};

export default AccountPaymentForm;

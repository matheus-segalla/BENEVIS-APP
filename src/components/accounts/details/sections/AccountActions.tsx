
import React from "react";
import { Button } from "@/components/ui/button";
import AccountPaymentForm from "../AccountPaymentForm";

type AccountActionsProps = {
  account: any;
  onPaymentSuccess: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
};

const AccountActions: React.FC<AccountActionsProps> = ({
  account,
  onPaymentSuccess,
  onOpenClearAccount,
  canClearAccount,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[300px]">
          <AccountPaymentForm 
            account={account}
            onPaymentSuccess={onPaymentSuccess}
          />
        </div>
        
        <Button 
          variant="destructive" 
          onClick={onOpenClearAccount}
          disabled={!canClearAccount}
          title={!canClearAccount ? "A conta deve ter saldo positivo e itens para ser quitada" : "Quitar toda a conta"}
        >
          Quitar Conta
        </Button>
      </div>
    </div>
  );
};

export default AccountActions;


import React from "react";
import { Button } from "@/components/ui/button";
import AccountPaymentForm from "../AccountPaymentForm";
import { ChevronDown, ChevronUp } from "lucide-react";

type AccountActionsProps = {
  account: any;
  onPaymentSuccess: () => void;
  onOpenPaymentHistory: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
  showPaymentHistory?: boolean;
};

const AccountActions: React.FC<AccountActionsProps> = ({
  account,
  onPaymentSuccess,
  onOpenPaymentHistory,
  onOpenClearAccount,
  canClearAccount,
  showPaymentHistory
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
          variant="secondary" 
          onClick={onOpenPaymentHistory}
          className="flex items-center gap-1"
          title="Visualizar histórico de pagamentos"
        >
          {showPaymentHistory ? (
            <>
              <ChevronUp className="h-4 w-4" /> Ocultar Histórico
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" /> Histórico de Pagamentos
            </>
          )}
        </Button>
        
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

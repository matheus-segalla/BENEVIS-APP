
import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import AccountPaymentForm from "../AccountPaymentForm";
import { ArrowDown, FileCheck } from "lucide-react";

type AccountActionsProps = {
  account: any;
  onPaymentSuccess: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
  compact?: boolean;
  hideQuitar?: boolean;
};

const AccountActions: React.FC<AccountActionsProps> = ({
  account,
  onPaymentSuccess,
  onOpenClearAccount,
  canClearAccount,
  compact = false,
  hideQuitar = false,
}) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {account.balance > 0 && (
          <Badge variant="construction" className="px-3 py-1">
            Saldo: {formatCurrency(account.balance)}
          </Badge>
        )}

        {!hideQuitar && canClearAccount && (
          <Button 
            variant="construction" 
            onClick={onOpenClearAccount}
            size="sm"
            className="gap-1"
          >
            <FileCheck className="h-4 w-4" />
            Quitar Conta
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[300px]">
          <AccountPaymentForm 
            account={account}
            onPaymentSuccess={onPaymentSuccess}
          />
        </div>
        
        {!hideQuitar && (
          <Button 
            variant="construction" 
            onClick={onOpenClearAccount}
            disabled={!canClearAccount}
            title={!canClearAccount ? "A conta deve ter saldo positivo e itens para ser quitada" : "Quitar toda a conta"}
            className="gap-1"
          >
            <FileCheck className="h-4 w-4" />
            Quitar Conta
          </Button>
        )}
      </div>
    </div>
  );
};

export default AccountActions;

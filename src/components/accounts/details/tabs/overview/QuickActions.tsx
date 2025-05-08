
import React from "react";
import AccountActions from "../../sections/AccountActions";

type QuickActionsProps = {
  account: any;
  onPaymentSuccess: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
};

const QuickActions: React.FC<QuickActionsProps> = ({
  account,
  onPaymentSuccess,
  onOpenClearAccount,
  canClearAccount,
}) => {
  // Como o botão de Quitar Conta foi movido para o cabeçalho,
  // passamos canClearAccount como false para AccountActions
  return (
    <div className="flex justify-end gap-2">
      <AccountActions
        account={account}
        onPaymentSuccess={onPaymentSuccess}
        onOpenClearAccount={onOpenClearAccount}
        canClearAccount={false} // Removido o botão de quitar conta daqui
        compact={true}
      />
    </div>
  );
};

export default QuickActions;

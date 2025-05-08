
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
  return (
    <div className="flex justify-end gap-2">
      <AccountActions
        account={account}
        onPaymentSuccess={onPaymentSuccess}
        onOpenClearAccount={onOpenClearAccount}
        canClearAccount={canClearAccount}
        compact={true}
      />
    </div>
  );
};

export default QuickActions;


import React from "react";
import AccountItemsTable from "../AccountItemsTable";
import AccountActions from "../sections/AccountActions";

type OverviewTabProps = {
  account: any;
  items: any[];
  onPaymentSuccess: () => void;
  onOpenPaymentHistory: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
};

const OverviewTab: React.FC<OverviewTabProps> = ({
  account,
  items,
  onPaymentSuccess,
  onOpenPaymentHistory,
  onOpenClearAccount,
  canClearAccount
}) => {
  // Use a state to track if payment history is shown/expanded
  const [isPaymentHistoryVisible, setIsPaymentHistoryVisible] = React.useState(false);
  
  // Toggle payment history visibility
  const handleTogglePaymentHistory = () => {
    setIsPaymentHistoryVisible(!isPaymentHistoryVisible);
    onOpenPaymentHistory(); // Call parent handler which now toggles accordion
  };
  
  return (
    <div className="space-y-8">
      {/* Payment Form and Buttons Row */}
      <AccountActions
        account={account}
        onPaymentSuccess={onPaymentSuccess}
        onOpenPaymentHistory={handleTogglePaymentHistory}
        onOpenClearAccount={onOpenClearAccount}
        canClearAccount={canClearAccount}
        showPaymentHistory={isPaymentHistoryVisible}
      />
      
      {/* Transactions Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Movimentações</h2>
        <AccountItemsTable items={items} />
      </div>
    </div>
  );
};

export default OverviewTab;

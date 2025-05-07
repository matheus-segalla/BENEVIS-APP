
import React from "react";
import AccountItemsTable from "../AccountItemsTable";
import AccountActions from "../sections/AccountActions";
import PaymentsAccordion from "../PaymentsAccordion";
import AddAccountProductForm from "../AddAccountProductForm";

type OverviewTabProps = {
  account: any;
  items: any[];
  payments: any[];
  customerName: string;
  onPaymentSuccess: () => void;
  onOpenPaymentHistory: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
};

const OverviewTab: React.FC<OverviewTabProps> = ({
  account,
  items,
  payments,
  customerName,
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
        onOpenClearAccount={onOpenClearAccount}
        canClearAccount={canClearAccount}
      />

      {/* Payment History Accordion */}
      {payments && payments.length > 0 && (
        <div className="mb-4">
          <PaymentsAccordion
            payments={payments}
            customerName={customerName}
            onDeletePayment={onPaymentSuccess}
          />
        </div>
      )}
      
      {/* Add Product Form - Added from AddProductsTab */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Adicionar Produtos</h2>
        <AddAccountProductForm
          account={account}
          onSuccess={onPaymentSuccess}
        />
      </div>
      
      {/* Transactions Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Movimentações</h2>
        <AccountItemsTable items={items} />
      </div>
    </div>
  );
};

export default OverviewTab;

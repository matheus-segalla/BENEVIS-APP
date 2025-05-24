
import React, { useState, useRef } from "react";
import { Customer } from "@/types/models";
import AccountHeader from "./sections/AccountHeader";
import AccountTabs from "./sections/AccountTabs";
import AccountDialogs from "./sections/AccountDialogs";
import PaymentFormModal from "./dialogs/PaymentFormModal";
import PaymentHistoryModal from "./dialogs/PaymentHistoryModal";
import PrintableContent from "./sections/PrintableContent";
import { handleAccountPrint } from "./print/handleAccountPrint";
import { useAccountDialogs } from "./hooks/useAccountDialogs";

type AccountContentProps = {
  account: any;
  customer: Customer;
  payments: any[];
  items: any[];
  onPaymentSuccess: () => void;
};

const AccountContent: React.FC<AccountContentProps> = ({
  account,
  customer,
  payments,
  items,
  onPaymentSuccess
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  const [isPaymentFormModalOpen, setIsPaymentFormModalOpen] = useState(false);
  const [isPaymentHistoryModalOpen, setIsPaymentHistoryModalOpen] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  
  const {
    isClearAccountDialogOpen,
    setIsClearAccountDialogOpen,
    handleDeletePayment
  } = useAccountDialogs(account, customer, onPaymentSuccess);

  const canClearAccount = account && account.balance > 0;

  const handlePrint = () => {
    handleAccountPrint(printRef);
  };

  const handleClearAccount = async () => {
    // Placeholder for clear account functionality
    setIsClearAccountDialogOpen(false);
    onPaymentSuccess();
  };

  const handleDeleteHistory = async () => {
    // Placeholder for delete history functionality
    onPaymentSuccess();
  };

  return (
    <div className="space-y-6">
      {/* Printable content - hidden from regular view */}
      <div className="hidden print:block">
        <PrintableContent 
          account={account}
          customer={customer}
          payments={payments}
          items={items}
        />
      </div>

      {/* Regular content - hidden during print */}
      <div className="print:hidden">
        <AccountHeader
          customer={customer}
          account={account}
          onPrint={handlePrint}
          onOpenClearAccount={() => setIsClearAccountDialogOpen(true)}
          canClearAccount={canClearAccount}
          onOpenPaymentForm={() => setIsPaymentFormModalOpen(true)}
          onOpenPaymentHistory={() => setIsPaymentHistoryModalOpen(true)}
        />
        
        <AccountTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          account={account}
          items={items}
          payments={payments}
          customer={customer}
          onPaymentSuccess={onPaymentSuccess}
          onOpenClearAccount={() => setIsClearAccountDialogOpen(true)}
          canClearAccount={canClearAccount}
          onDeletePayment={handleDeletePayment}
        />
      </div>

      <AccountDialogs
        isClearAccountDialogOpen={isClearAccountDialogOpen}
        setIsClearAccountDialogOpen={setIsClearAccountDialogOpen}
        isPaymentHistoryDialogOpen={false}
        setIsPaymentHistoryDialogOpen={() => {}}
        isDeleteHistoryDialogOpen={false}
        setIsDeleteHistoryDialogOpen={() => {}}
        customer={customer}
        account={account}
        payments={payments}
        onClearAccount={handleClearAccount}
        onDeleteHistory={handleDeleteHistory}
        onDeletePayment={handleDeletePayment}
      />

      {/* Payment Form Modal */}
      <PaymentFormModal
        isOpen={isPaymentFormModalOpen}
        onOpenChange={setIsPaymentFormModalOpen}
        account={account}
        customerName={customer.name}
        onPaymentSuccess={onPaymentSuccess}
      />

      {/* Payment History Modal */}
      <PaymentHistoryModal
        isOpen={isPaymentHistoryModalOpen}
        onOpenChange={setIsPaymentHistoryModalOpen}
        payments={payments}
        customerName={customer.name}
        onDeletePayment={handleDeletePayment}
      />
    </div>
  );
};

export default AccountContent;

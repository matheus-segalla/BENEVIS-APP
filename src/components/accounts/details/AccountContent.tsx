
import React, { useState, useRef } from "react";
import { Customer } from "@/types/models";
import AccountHeader from "./sections/AccountHeader";
import AccountTabs from "./sections/AccountTabs";
import AccountDialogs from "./sections/AccountDialogs";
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
  const printRef = useRef<HTMLDivElement>(null);
  
  const {
    isClearAccountDialogOpen,
    setIsClearAccountDialogOpen,
    isPaymentHistoryDialogOpen,
    setIsPaymentHistoryDialogOpen,
    isDeleteHistoryDialogOpen,
    setIsDeleteHistoryDialogOpen,
    canClearAccount,
    handleClearAccount,
    handleDeleteHistory,
    handleDeletePayment
  } = useAccountDialogs(account, customer, onPaymentSuccess);

  const handlePrint = () => {
    handleAccountPrint(printRef);
  };

  return (
    <div className="space-y-6">
      {/* Printable content - hidden from regular view */}
      <div className="hidden print:block">
        <PrintableContent 
          ref={printRef}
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
          onPaymentSuccess={onPaymentSuccess}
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
        isPaymentHistoryDialogOpen={isPaymentHistoryDialogOpen}
        setIsPaymentHistoryDialogOpen={setIsPaymentHistoryDialogOpen}
        isDeleteHistoryDialogOpen={isDeleteHistoryDialogOpen}
        setIsDeleteHistoryDialogOpen={setIsDeleteHistoryDialogOpen}
        customer={customer}
        account={account}
        payments={payments}
        onClearAccount={handleClearAccount}
        onDeleteHistory={handleDeleteHistory}
        onDeletePayment={handleDeletePayment}
      />
    </div>
  );
};

export default AccountContent;

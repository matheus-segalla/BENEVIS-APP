
import React, { useState, useRef } from "react";
import { Customer } from "@/types/models";
import AccountHeader from "./sections/AccountHeader";
import AccountTabs from "./sections/AccountTabs";
import AccountDialogs from "./sections/AccountDialogs";
import PaymentFormModal from "./dialogs/PaymentFormModal";
import PaymentHistoryModal from "./dialogs/PaymentHistoryModal";
import ClearAccountSuccessDialog from "./dialogs/ClearAccountSuccessDialog";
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
    isClearDialogOpen,
    setIsClearDialogOpen,
    handleDeletePayment,
    canClearAccount,
    handleClearAccount,
    isSuccessDialogOpen,
    setIsSuccessDialogOpen,
    handlePrintAfterSuccess,
    handleViewHistory,
    handleReturnToAccount,
    clearedAmount
  } = useAccountDialogs(account, customer, onPaymentSuccess, printRef, () => setActiveTab("history"));

  const handlePrint = () => {
    handleAccountPrint(printRef);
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
          onOpenClearAccount={() => setIsClearDialogOpen(true)}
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
          onOpenClearAccount={() => setIsClearDialogOpen(true)}
          canClearAccount={canClearAccount}
          onDeletePayment={handleDeletePayment}
        />
      </div>

      <AccountDialogs
        isClearAccountDialogOpen={isClearDialogOpen}
        setIsClearAccountDialogOpen={setIsClearDialogOpen}
        isPaymentHistoryDialogOpen={false}
        setIsPaymentHistoryDialogOpen={() => {}}
        isDeleteHistoryDialogOpen={false}
        setIsDeleteHistoryDialogOpen={() => {}}
        customer={customer}
        account={account}
        payments={payments}
        onClearAccount={(shouldPrint: boolean) => handleClearAccount(shouldPrint)}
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

      {/* Clear Account Success Dialog */}
      <ClearAccountSuccessDialog
        isOpen={isSuccessDialogOpen}
        onClose={() => setIsSuccessDialogOpen(false)}
        onPrint={handlePrintAfterSuccess}
        onViewHistory={handleViewHistory}
        onReturn={handleReturnToAccount}
        clearedAmount={clearedAmount}
        customerName={customer.name}
      />
    </div>
  );
};

export default AccountContent;

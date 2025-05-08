
import React, { useRef } from "react";
import { Customer } from "@/types/models";
import { useData } from "@/context/DataContext";
import { handleAccountPrint } from "./print/handleAccountPrint";
import { useClearAccount } from "./useClearAccount";
import { useAccountDialogs } from "./hooks/useAccountDialogs";
import { AnimatedContainer } from "@/components/ui/animated-container";
import AccountHeader from "./sections/AccountHeader";
import PrintableContent from "./sections/PrintableContent";
import AccountTabs from "./sections/AccountTabs";
import AccountDialogs from "./sections/AccountDialogs";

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
  const { products } = useData();
  const [activeTab, setActiveTab] = React.useState("overview");
  const printRef = useRef<HTMLDivElement>(null);
  
  const {
    isClearDialogOpen,
    setIsClearDialogOpen,
    isSuccessDialogOpen,
    setIsSuccessDialogOpen,
    isSubmitting,
    handleClearAccount,
    handlePrintAfterSuccess,
    handleViewHistory,
    handleReturnToAccount,
    printRef: clearAccountPrintRef,
    clearedAmount
  } = useClearAccount(
    account, 
    customer, 
    onPaymentSuccess, 
    () => setActiveTab("history")
  );
  
  const {
    handleDeletePayment,
    isDeletingPayment
  } = useAccountDialogs(account, onPaymentSuccess);
  
  const handlePrint = () => {
    console.log("Iniciando impressão normal");
    handleAccountPrint(printRef);
  };

  // Check if the account has a positive balance and has items
  const canClearAccount = account.balance > 0 && items.length > 0;
  
  return (
    <AnimatedContainer className="space-y-6">
      {/* Customer Header Information */}
      <AccountHeader 
        customer={customer} 
        account={account}
        onPrint={handlePrint}
        onOpenClearAccount={() => setIsClearDialogOpen(true)}
        canClearAccount={canClearAccount}
      />

      {/* Hidden printable content */}
      <PrintableContent
        printRef={printRef}
        clearAccountPrintRef={clearAccountPrintRef}
        account={account}
        customer={customer}
        items={items}
        payments={payments}
      />

      {/* Tabs Navigation */}
      <AccountTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        account={account}
        items={items}
        payments={payments}
        customer={customer}
        onPaymentSuccess={onPaymentSuccess}
        onOpenClearAccount={() => setIsClearDialogOpen(true)}
        canClearAccount={false} // Removemos o botão aqui
        onDeletePayment={handleDeletePayment}
      />

      {/* Account Dialogs */}
      <AccountDialogs
        isClearDialogOpen={isClearDialogOpen}
        setIsClearDialogOpen={setIsClearDialogOpen}
        isSuccessDialogOpen={isSuccessDialogOpen}
        setIsSuccessDialogOpen={setIsSuccessDialogOpen}
        isSubmitting={isSubmitting}
        handleClearAccount={handleClearAccount}
        handlePrintAfterSuccess={handlePrintAfterSuccess}
        handleViewHistory={handleViewHistory}
        handleReturnToAccount={handleReturnToAccount}
        clearedAmount={clearedAmount}
        customerName={customer.name}
        balance={account.balance}
      />
    </AnimatedContainer>
  );
};

export default AccountContent;

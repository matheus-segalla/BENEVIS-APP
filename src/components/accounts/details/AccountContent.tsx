
import React, { useRef } from "react";
import { Customer } from "@/types/models";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useData } from "@/context/DataContext";
import PrintableAccountContent from "./print/PrintableAccountContent";
import { handleAccountPrint } from "./print/handleAccountPrint";
import ClearAccountDialog from "./dialogs/ClearAccountDialog";
import ClearAccountSuccessDialog from "./dialogs/ClearAccountSuccessDialog";
import AccountHistoryTab from "./AccountHistoryTab";
import { useClearAccount } from "./useClearAccount";
import { useAccountDialogs } from "./hooks/useAccountDialogs";
import CustomerHeader from "./sections/CustomerHeader";
import OverviewTab from "./tabs/OverviewTab";
import ManageProductsTab from "./tabs/ManageProductsTab";
import { AnimatedContainer } from "@/components/ui/animated-container";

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
    handleAccountPrint(printRef);
  };

  // Check if the account has a positive balance and has items
  const canClearAccount = account.balance > 0 && items.length > 0;
  
  return (
    <AnimatedContainer className="space-y-6">
      {/* Customer Header Information */}
      <CustomerHeader 
        customer={customer} 
        accountBalance={account.balance}
        onPrint={handlePrint}
      />

      {/* Hidden printable content for regular printing */}
      <div className="hidden">
        <div ref={printRef}>
          <PrintableAccountContent
            account={account}
            customer={customer}
            items={items}
            payments={payments}
          />
        </div>
      </div>

      {/* Hidden printable content for account clearing */}
      <div className="hidden">
        <div ref={clearAccountPrintRef}>
          <PrintableAccountContent
            account={account}
            customer={customer}
            items={items}
            payments={payments}
          />
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="overview">Conta Atual</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          <OverviewTab 
            account={account}
            items={items}
            payments={payments}
            customerName={customer.name}
            onPaymentSuccess={onPaymentSuccess}
            onOpenPaymentHistory={() => setActiveTab("history")}
            onOpenClearAccount={() => setIsClearDialogOpen(true)}
            canClearAccount={canClearAccount}
            onDeletePayment={handleDeletePayment}
          />
        </TabsContent>
        
        <TabsContent value="history">
          <AccountHistoryTab 
            customerId={customer.id} 
            paymentsData={payments}
          />
        </TabsContent>
      </Tabs>

      {/* Clear Account Confirmation Dialog */}
      <ClearAccountDialog 
        isOpen={isClearDialogOpen}
        onOpenChange={setIsClearDialogOpen}
        onConfirm={handleClearAccount}
        isSubmitting={isSubmitting}
        balance={account.balance}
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
    </AnimatedContainer>
  );
};

export default AccountContent;

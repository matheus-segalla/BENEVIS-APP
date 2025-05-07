
import React, { useRef } from "react";
import { Customer } from "@/types/models";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useData } from "@/context/DataContext";
import PrintableAccountContent from "./print/PrintableAccountContent";
import { handleAccountPrint } from "./print/handleAccountPrint";
import ClearAccountDialog from "./dialogs/ClearAccountDialog";
import AccountHistoryTab from "./AccountHistoryTab";
import { useClearAccount } from "./useClearAccount";
import { useAccountDialogs } from "./hooks/useAccountDialogs";
import CustomerHeader from "./sections/CustomerHeader";
import OverviewTab from "./tabs/OverviewTab";
import AddProductsTab from "./tabs/AddProductsTab";
import ManageProductsTab from "./tabs/ManageProductsTab";
import PaymentsAccordion from "./PaymentsAccordion";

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
  const [showPaymentHistory, setShowPaymentHistory] = React.useState(false);
  const printRef = useRef<HTMLDivElement>(null);
  
  const {
    isClearDialogOpen,
    setIsClearDialogOpen,
    isSubmitting,
    handleClearAccount,
    printRef: clearAccountPrintRef
  } = useClearAccount(account, onPaymentSuccess);
  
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
    <div className="space-y-6">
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

      {/* Payment History Accordion (conditional) */}
      {showPaymentHistory && (
        <div className="mb-6">
          <PaymentsAccordion
            payments={payments}
            customerName={customer.name}
            onDeletePayment={handleDeletePayment}
          />
        </div>
      )}

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="w-full grid grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="add-products">Adicionar Produtos</TabsTrigger>
          <TabsTrigger value="manage-products">Gerenciar Produtos</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          <OverviewTab 
            account={account}
            items={items}
            onPaymentSuccess={onPaymentSuccess}
            onOpenPaymentHistory={() => setShowPaymentHistory(!showPaymentHistory)}
            onOpenClearAccount={() => setIsClearDialogOpen(true)}
            canClearAccount={canClearAccount}
          />
        </TabsContent>
        
        <TabsContent value="add-products">
          <AddProductsTab 
            account={account}
            onSuccess={onPaymentSuccess}
          />
        </TabsContent>
        
        <TabsContent value="manage-products">
          <ManageProductsTab 
            items={items}
            account={account}
            onItemsChange={onPaymentSuccess}
            products={products}
          />
        </TabsContent>

        <TabsContent value="history">
          <AccountHistoryTab customerId={customer.id} />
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
    </div>
  );
};

export default AccountContent;

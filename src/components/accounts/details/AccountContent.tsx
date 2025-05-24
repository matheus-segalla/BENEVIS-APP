
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAccountDialogs } from "./hooks/useAccountDialogs";
import AccountDialogs from "./sections/AccountDialogs";
import CustomerHeader from "./sections/CustomerHeader";
import AccountHeader from "./sections/AccountHeader";
import OverviewTab from "./tabs/OverviewTab";
import AddProductsTab from "./tabs/AddProductsTab";
import ManageProductsTab from "./tabs/ManageProductsTab";

type AccountContentProps = {
  account: any;
  customer: any;
  payments: any[];
  items: any[];
  onPaymentSuccess: () => void;
  onAccountCleared?: (customerId: string) => void;
};

const AccountContent: React.FC<AccountContentProps> = ({
  account,
  customer,
  payments,
  items,
  onPaymentSuccess,
  onAccountCleared
}) => {
  const [activeTab, setActiveTab] = useState("overview");
  
  const {
    isClearAccountDialogOpen,
    setIsClearAccountDialogOpen,
    isPaymentHistoryDialogOpen,
    setIsPaymentHistoryDialogOpen,
    isDeleteHistoryDialogOpen,
    setIsDeleteHistoryDialogOpen,
    canClearAccount,
    handleDeletePayment,
    handleClearAccount,
    handleDeleteHistory
  } = useAccountDialogs(account, onPaymentSuccess, onAccountCleared);

  const handleAccountClearedFromPayment = (customerId: string) => {
    if (onAccountCleared) {
      onAccountCleared(customerId);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Customer and Account Headers */}
      <CustomerHeader 
        customer={customer} 
        accountBalance={account.balance}
        onPrint={handlePrint}
      />
      <AccountHeader 
        customer={customer}
        account={account}
        onPrint={handlePrint}
        onOpenClearAccount={() => setIsClearAccountDialogOpen(true)}
        canClearAccount={canClearAccount}
        onOpenPaymentHistory={() => setIsPaymentHistoryDialogOpen(true)}
      />
      
      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="add-products">Adicionar Produtos</TabsTrigger>
          <TabsTrigger value="manage-products">Gerenciar Produtos</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <OverviewTab
            account={account}
            items={items}
            payments={payments}
            customerName={customer.name}
            onPaymentSuccess={onPaymentSuccess}
            onOpenPaymentHistory={() => setIsPaymentHistoryDialogOpen(true)}
            onOpenClearAccount={() => setIsClearAccountDialogOpen(true)}
            canClearAccount={canClearAccount}
            onDeletePayment={handleDeletePayment}
            onAccountCleared={handleAccountClearedFromPayment}
          />
        </TabsContent>
        
        <TabsContent value="add-products">
          <AddProductsTab account={account} onSuccess={onPaymentSuccess} />
        </TabsContent>
        
        <TabsContent value="manage-products">
          <ManageProductsTab account={account} items={items} onSuccess={onPaymentSuccess} />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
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

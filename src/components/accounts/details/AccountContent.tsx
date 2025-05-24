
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
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    isPaymentHistoryOpen,
    setIsPaymentHistoryOpen,
    isClearAccountOpen,
    setIsClearAccountOpen,
    canClearAccount,
    handleDeletePayment,
    handleClearAccount
  } = useAccountDialogs(account, onPaymentSuccess);

  const handleAccountClearedFromPayment = (customerId: string) => {
    if (onAccountCleared) {
      onAccountCleared(customerId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Customer and Account Headers */}
      <CustomerHeader customer={customer} />
      <AccountHeader account={account} />
      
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
            onOpenPaymentHistory={() => setIsPaymentHistoryOpen(true)}
            onOpenClearAccount={() => setIsClearAccountOpen(true)}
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
        account={account}
        customerName={customer.name}
        payments={payments}
        isPaymentModalOpen={isPaymentModalOpen}
        setIsPaymentModalOpen={setIsPaymentModalOpen}
        isPaymentHistoryOpen={isPaymentHistoryOpen}
        setIsPaymentHistoryOpen={setIsPaymentHistoryOpen}
        isClearAccountOpen={isClearAccountOpen}
        setIsClearAccountOpen={setIsClearAccountOpen}
        onPaymentSuccess={onPaymentSuccess}
        onDeletePayment={handleDeletePayment}
        onClearAccount={handleClearAccount}
        onAccountCleared={handleAccountClearedFromPayment}
      />
    </div>
  );
};

export default AccountContent;

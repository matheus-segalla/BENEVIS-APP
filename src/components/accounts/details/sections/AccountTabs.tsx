
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import OverviewTab from "../tabs/OverviewTab";
import AccountHistoryTab from "../AccountHistoryTab";

type AccountTabsProps = {
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  account: any;
  items: any[];
  payments: any[];
  customer: any;
  onPaymentSuccess: () => void;
  onOpenClearAccount: () => void;
  canClearAccount: boolean;
  onDeletePayment: (paymentId: string) => void;
};

const AccountTabs: React.FC<AccountTabsProps> = ({
  activeTab,
  setActiveTab,
  account,
  items,
  payments,
  customer,
  onPaymentSuccess,
  onOpenClearAccount,
  canClearAccount,
  onDeletePayment
}) => {
  return (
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
          onOpenClearAccount={onOpenClearAccount}
          canClearAccount={canClearAccount}
          onDeletePayment={onDeletePayment}
        />
      </TabsContent>
      
      <TabsContent value="history">
        <AccountHistoryTab 
          customerId={customer.id} 
          paymentsData={payments}
        />
      </TabsContent>
    </Tabs>
  );
};

export default AccountTabs;

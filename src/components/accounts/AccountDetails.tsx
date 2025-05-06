
import React from "react";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useAccountData } from "./details/useAccountData";
import AccountContent from "./details/AccountContent";
import AccountNotFound from "./details/AccountNotFound";

type AccountDetailsProps = {
  customerId: string;
};

const AccountDetails: React.FC<AccountDetailsProps> = ({ customerId }) => {
  const { findCustomerById } = useData();
  const {
    account,
    items,
    payments,
    loading,
    refreshData
  } = useAccountData(customerId);
  
  const customer = findCustomerById(customerId);
  
  if (loading) {
    return <div className="flex justify-center p-10">Carregando dados da conta...</div>;
  }
  
  if (!customer) {
    return <div className="text-red-600">Cliente não encontrado</div>;
  }
  
  if (!account) {
    return <AccountNotFound />;
  }

  return (
    <div className="space-y-6">
      <AccountContent 
        account={account}
        customer={customer}
        payments={payments}
        items={items}
        onPaymentSuccess={refreshData}
      />
    </div>
  );
};

export default AccountDetails;

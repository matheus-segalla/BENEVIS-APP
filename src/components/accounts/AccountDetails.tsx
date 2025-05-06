
import React from "react";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useAccountData } from "./details/useAccountData";
import AccountContent from "./details/AccountContent";
import AccountNotFound from "./details/AccountNotFound";
import { ArrowLeft } from "lucide-react";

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">{customer.name}</h2>
          <p className="text-muted-foreground">{customer.phone || "Sem telefone cadastrado"}</p>
        </div>
        <div className={`px-3 py-1 rounded-md ${account.balance > 0 ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
          {account.balance > 0 ? "Em aberto" : "Pago"}
        </div>
      </div>
      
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

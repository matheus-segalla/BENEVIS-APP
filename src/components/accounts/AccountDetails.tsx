
import React from "react";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useAccountData } from "./details/useAccountData";
import AccountContent from "./details/AccountContent";
import AccountNotFound from "./details/AccountNotFound";
import AccountClearedNotice from "./history/AccountClearedNotice";
import { ArrowLeft } from "lucide-react";

type AccountDetailsProps = {
  customerId: string;
  onBack: () => void;
  updateAccountInList?: (accountId: string, newData: any) => void;
  onAccountCleared?: (customerId: string) => void;
};

const AccountDetails: React.FC<AccountDetailsProps> = ({ 
  customerId, 
  onBack, 
  updateAccountInList,
  onAccountCleared 
}) => {
  const { findCustomerById } = useData();
  const {
    account,
    items,
    payments,
    loading,
    refreshData,
    isAccountCleared
  } = useAccountData(customerId);
  
  const customer = findCustomerById(customerId);
  
  if (loading) {
    return <div className="flex justify-center p-10">Carregando dados da conta...</div>;
  }
  
  if (!customer) {
    return <div className="text-red-600">Cliente não encontrado</div>;
  }
  
  if (isAccountCleared) {
    return (
      <AccountClearedNotice 
        customer={customer}
        onBack={onBack}
        onViewHistory={() => {
          // Navigate to history page for this customer
          if (onAccountCleared) {
            onAccountCleared(customerId);
          }
        }}
      />
    );
  }
  
  if (!account) {
    return <AccountNotFound />;
  }

  // This will be called after successful operations to update both local state and parent component state
  const handleDataUpdate = () => {
    refreshData();
    // Also update the account in the main accounts list if the function is provided
    if (updateAccountInList && account) {
      updateAccountInList(account.id, { balance: account.balance });
    }
  };

  const handleAccountCleared = (clearedCustomerId: string) => {
    // Refresh data to detect the cleared account
    refreshData();
    // Notify parent component
    if (onAccountCleared) {
      onAccountCleared(clearedCustomerId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center mb-6">
        <Button
          variant="outline"
          onClick={onBack}
          size="sm"
          className="flex items-center gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>
        <h1 className="text-3xl font-bold ml-4">Contas de Clientes</h1>
      </div>
      
      <AccountContent 
        account={account}
        customer={customer}
        payments={payments}
        items={items}
        onPaymentSuccess={handleDataUpdate}
        onAccountCleared={handleAccountCleared}
      />
    </div>
  );
};

export default AccountDetails;

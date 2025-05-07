
import React from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import AccountDetails from "@/components/accounts/AccountDetails";
import CreateAccountDialog from "@/components/accounts/CreateAccountDialog";
import { PlusCircle } from "lucide-react";
import AccountOverview from "@/components/accounts/page/AccountOverview";
import AccountStatistics from "@/components/accounts/page/AccountStatistics";
import { useAccountsPage } from "@/hooks/accounts/useAccountsPage";

const Accounts = () => {
  const {
    accounts,
    selectedCustomerId,
    setSelectedCustomerId,
    isCreateAccountDialogOpen,
    setIsCreateAccountDialogOpen,
    loading,
    loadAccounts,
    updateAccountInList,
    deleteAccount
  } = useAccountsPage();

  return (
    <Layout>
      <div className="space-y-6">
        {selectedCustomerId ? (
          <AccountDetails 
            customerId={selectedCustomerId} 
            onBack={() => setSelectedCustomerId(null)}
            updateAccountInList={updateAccountInList}
          />
        ) : (
          <>
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold">Contas de Clientes</h1>
              <Button 
                onClick={() => setIsCreateAccountDialogOpen(true)}
              >
                <PlusCircle className="mr-2 h-4 w-4" /> Nova Conta
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <AccountOverview 
                accounts={accounts}
                loading={loading}
                onSelectAccount={setSelectedCustomerId}
                onDeleteAccount={deleteAccount}
              />
              <AccountStatistics accounts={accounts} />
            </div>
          </>
        )}

        <CreateAccountDialog 
          open={isCreateAccountDialogOpen} 
          onClose={() => setIsCreateAccountDialogOpen(false)}
          onSuccess={loadAccounts}
        />
      </div>
    </Layout>
  );
};

export default Accounts;

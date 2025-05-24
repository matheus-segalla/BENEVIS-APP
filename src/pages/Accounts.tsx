
import React from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import AccountDetails from "@/components/accounts/AccountDetails";
import CreateAccountDialog from "@/components/accounts/CreateAccountDialog";
import { PlusCircle, Search, History } from "lucide-react";
import AccountOverview from "@/components/accounts/page/AccountOverview";
import AccountStatistics from "@/components/accounts/page/AccountStatistics";
import { useAccountsPage } from "@/hooks/accounts/useAccountsPage";
import { Input } from "@/components/ui/input";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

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
    deleteAccount,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages
  } = useAccountsPage();

  const handleAccountCleared = (customerId: string) => {
    // Remove the account from the list and refresh
    loadAccounts();
    setSelectedCustomerId(null);
  };

  const handleViewHistory = () => {
    // TODO: Navigate to history page
    console.log("Navigate to history page");
  };

  return (
    <Layout>
      <div className="space-y-6">
        {selectedCustomerId ? (
          <AccountDetails 
            customerId={selectedCustomerId} 
            onBack={() => setSelectedCustomerId(null)}
            updateAccountInList={updateAccountInList}
            onAccountCleared={handleAccountCleared}
          />
        ) : (
          <>
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold">Contas de Clientes</h1>
              <div className="flex gap-2">
                <Button 
                  variant="outline"
                  onClick={handleViewHistory}
                  className="gap-2"
                >
                  <History className="h-4 w-4" />
                  Histórico
                </Button>
                <Button 
                  onClick={() => setIsCreateAccountDialogOpen(true)}
                >
                  <PlusCircle className="mr-2 h-4 w-4" /> Nova Conta
                </Button>
              </div>
            </div>

            {/* Statistics card at the top */}
            <AccountStatistics accounts={accounts} />

            {/* Search and filter */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Buscar por nome de cliente ou valor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 max-w-md"
              />
            </div>

            {/* Full width account overview */}
            <AccountOverview 
              accounts={accounts}
              loading={loading}
              onSelectAccount={setSelectedCustomerId}
              onDeleteAccount={deleteAccount}
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        isActive={page === currentPage}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            )}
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

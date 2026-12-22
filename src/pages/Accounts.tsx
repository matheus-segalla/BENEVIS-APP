
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ModernLayout from "@/components/ModernLayout";
import AccountDetails from "@/components/accounts/AccountDetails";
import CreateAccountDialog from "@/components/accounts/CreateAccountDialog";
import { CreditCard, Search } from "lucide-react";
import AccountOverview from "@/components/accounts/page/AccountOverview";
import AccountStatistics from "@/components/accounts/page/AccountStatistics";
import { useAccountsPage } from "@/hooks/accounts/useAccountsPage";
import { Input } from "@/components/ui/input";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";

const Accounts = () => {
  const { id: routeCustomerId } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const {
    accounts,
    allAccounts,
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

  useEffect(() => {
    if (routeCustomerId && routeCustomerId !== selectedCustomerId) {
      setSelectedCustomerId(routeCustomerId);
    } else if (!routeCustomerId && selectedCustomerId) {
      setSelectedCustomerId(null);
    }
  }, [routeCustomerId, selectedCustomerId, setSelectedCustomerId]);

  const handleSelectAccount = (customerId: string) => {
    setSelectedCustomerId(customerId);
    navigate(`/contas/${customerId}`);
  };

  const handleBackToList = () => {
    setSelectedCustomerId(null);
    navigate("/contas");
  };

  return (
    <ModernLayout>
      <div className="space-y-6">
        {selectedCustomerId ? (
          <AccountDetails 
            customerId={selectedCustomerId} 
            onBack={handleBackToList}
            updateAccountInList={updateAccountInList}
          />
        ) : (
          <>
            <ColoredPageHeader
              title="Contas de Clientes"
              description="Gerencie as contas e créditos dos seus clientes"
              icon={CreditCard}
              theme="accounts"
              onCreateNew={() => setIsCreateAccountDialogOpen(true)}
              createButtonText="Nova Conta"
            />

            {/* Statistics card at the top */}
            <AccountStatistics accounts={allAccounts} />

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
              onSelectAccount={handleSelectAccount}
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
    </ModernLayout>
  );
};

export default Accounts;

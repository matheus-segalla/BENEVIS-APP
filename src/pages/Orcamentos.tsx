
import React from "react";
import Layout from "@/components/Layout";
import PageHeader from "@/components/shared/PageHeader";
import OrcamentosContent from "@/components/budget/OrcamentosContent";
import OrcamentosDialogs from "@/components/budget/OrcamentosDialogs";
import { useOrcamentosPage } from "@/hooks/budget/useOrcamentosPage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const Orcamentos = () => {
    const {
        isDialogOpen,
        setIsDialogOpen,
        editingBudget,
        searchTerm,
        setSearchTerm,
        paginatedBudgets,
        currentPage,
        setCurrentPage,
        totalPages,
        isViewBudgetDialogOpen,
        setIsViewBudgetDialogOpen,
        viewingBudget,
        isDeleteDialogOpen,
        setIsDeleteDialogOpen,
        isLoading,
        isProcessingAction,
        handleEditBudget,
        handleViewBudget,
        handleDeleteBudget,
        handleConfirmDelete,
        handleCloseDialog,
        handleNewBudget,
        isEditBudgetDialogOpen,
        setIsEditBudgetDialogOpen
    } = useOrcamentosPage();

    return (
        <Layout>
            <div className="space-y-6">
                <PageHeader 
                    title="Orçamentos"
                    description="Gerencie todos os seus orçamentos"
                    onCreateNew={handleNewBudget}
                    createButtonText="Novo Orçamento"
                    isProcessingAction={isProcessingAction}
                >
                    <div className="relative w-full max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Buscar orçamentos..."
                            className="pl-8 w-full bg-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </PageHeader>

                {isLoading ? (
                    <div className="flex justify-center p-8">
                        <LoadingSpinner size={32} />
                    </div>
                ) : (
                    <OrcamentosContent
                        budgets={paginatedBudgets}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        totalPages={totalPages}
                        onViewBudget={handleViewBudget}
                        onEditBudget={handleEditBudget}
                        onDeleteBudget={handleDeleteBudget}
                        isProcessingAction={isProcessingAction}
                    />
                )}

                <OrcamentosDialogs
                    isDialogOpen={isDialogOpen}
                    setIsDialogOpen={setIsDialogOpen}
                    editingBudget={editingBudget}
                    isViewDialogOpen={isViewBudgetDialogOpen}
                    setIsViewDialogOpen={setIsViewBudgetDialogOpen}
                    viewingBudget={viewingBudget}
                    isDeleteDialogOpen={isDeleteDialogOpen}
                    setIsDeleteDialogOpen={setIsDeleteDialogOpen}
                    onConfirmDelete={handleConfirmDelete}
                    onSubmitSuccess={handleCloseDialog}
                    isProcessingAction={isProcessingAction}
                    isEditBudgetDialogOpen={isEditBudgetDialogOpen}
                    setIsEditBudgetDialogOpen={setIsEditBudgetDialogOpen}
                />
            </div>
        </Layout>
    );
};

export default Orcamentos;

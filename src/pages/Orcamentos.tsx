
import React from "react";
import Layout from "@/components/Layout";
import BudgetsTable from "@/components/budget/BudgetsTable";
import OrcamentosPageHeader from "@/components/budget/OrcamentosPageHeader";
import OrcamentosDialogs from "@/components/budget/OrcamentosDialogs";
import { useOrcamentosPage } from "@/hooks/budget/useOrcamentosPage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const Orcamentos = () => {
    const {
        isDialogOpen,
        setIsDialogOpen,
        editingBudget,
        searchTerm,
        setSearchTerm,
        filteredBudgets,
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
        handleNewBudget
    } = useOrcamentosPage();

    return (
        <Layout>
            <div className="space-y-6">
                <OrcamentosPageHeader 
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    onNewBudget={handleNewBudget}
                    isProcessingAction={isProcessingAction}
                />

                {isLoading ? (
                    <div className="flex justify-center p-8">
                        <LoadingSpinner size={32} />
                    </div>
                ) : (
                    <BudgetsTable
                        budgets={filteredBudgets}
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
                />
            </div>
        </Layout>
    );
};

export default Orcamentos;

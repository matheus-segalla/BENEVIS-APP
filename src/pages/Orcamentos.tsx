
import React from "react";
import Layout from "@/components/Layout";
import BudgetsTable from "@/components/budget/BudgetsTable";
import OrcamentosPageHeader from "@/components/budget/OrcamentosPageHeader";
import OrcamentosDialogs from "@/components/budget/OrcamentosDialogs";
import { useOrcamentosPage } from "@/hooks/budget/useOrcamentosPage";

const Orcamentos = () => {
    const {
        isDialogOpen,
        setIsDialogOpen,
        editingBudget,
        searchTerm,
        setSearchTerm,
        filteredBudgets,
        isViewDialogOpen,
        setIsViewDialogOpen,
        viewingBudget,
        isDeleteDialogOpen,
        setIsDeleteDialogOpen,
        isProcessingAction,
        isManualClient,
        setIsManualClient,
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
                    isManualClient={isManualClient}
                    setIsManualClient={setIsManualClient}
                />

                <BudgetsTable
                    budgets={filteredBudgets}
                    onViewBudget={handleViewBudget}
                    onEditBudget={handleEditBudget}
                    onDeleteBudget={handleDeleteBudget}
                    isProcessingAction={isProcessingAction}
                />

                <OrcamentosDialogs
                    isDialogOpen={isDialogOpen}
                    setIsDialogOpen={setIsDialogOpen}
                    editingBudget={editingBudget}
                    isViewDialogOpen={isViewDialogOpen}
                    setIsViewDialogOpen={setIsViewDialogOpen}
                    viewingBudget={viewingBudget}
                    isDeleteDialogOpen={isDeleteDialogOpen}
                    setIsDeleteDialogOpen={setIsDeleteDialogOpen}
                    onConfirmDelete={handleConfirmDelete}
                    onSubmitSuccess={handleCloseDialog}
                    isProcessingAction={isProcessingAction}
                    isManualClient={isManualClient}
                />
            </div>
        </Layout>
    );
};

export default Orcamentos;

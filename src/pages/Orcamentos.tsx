
import React, { useEffect } from "react";
import Layout from "@/components/Layout";
import OrcamentosContent from "@/components/budget/OrcamentosContent";
import OrcamentosDialogs from "@/components/budget/OrcamentosDialogs";
import { useOrcamentosPage } from "@/hooks/budget/useOrcamentosPage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import OrcamentosPageHeader from "@/components/budget/OrcamentosPageHeader";
import { useData } from "@/context/DataContext";

const Orcamentos = () => {
    // Pre-load budgets when component mounts
    const { loadBudgets } = useData();
    
    useEffect(() => {
        // Load budgets data when component mounts
        loadBudgets();
    }, [loadBudgets]);
    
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
        setIsEditBudgetDialogOpen,
        isCreateBudgetDialogOpen,
        setIsCreateBudgetDialogOpen
    } = useOrcamentosPage();

    return (
        <Layout>
            <div className="space-y-6">
                <OrcamentosPageHeader
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    onCreateNew={handleNewBudget}
                    isProcessingAction={isProcessingAction}
                />

                {isLoading ? (
                    <div className="flex justify-center p-8">
                        <LoadingSpinner size={32} className="text-budget-600" />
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
                    isCreateBudgetDialogOpen={isCreateBudgetDialogOpen}
                    setIsCreateBudgetDialogOpen={setIsCreateBudgetDialogOpen}
                />
            </div>
        </Layout>
    );
};

export default Orcamentos;

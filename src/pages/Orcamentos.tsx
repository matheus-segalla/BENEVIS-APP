
import React from "react";
import ModernLayout from "@/components/ModernLayout";
import OrcamentosContent from "@/components/budget/OrcamentosContent";
import OrcamentosDialogs from "@/components/budget/OrcamentosDialogs";
import { useOrcamentosPage } from "@/hooks/budget/useOrcamentosPage";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Calculator, Search } from "lucide-react";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";
import { Input } from "@/components/ui/input";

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
        setIsEditBudgetDialogOpen,
        isCreateBudgetDialogOpen,
        setIsCreateBudgetDialogOpen
    } = useOrcamentosPage();

    return (
        <ModernLayout>
            <div className="space-y-6">
                <ColoredPageHeader
                    title="Orçamentos"
                    description="Crie e gerencie orçamentos para seus clientes"
                    icon={Calculator}
                    theme="budget"
                    onCreateNew={handleNewBudget}
                    createButtonText="Novo Orçamento"
                    isProcessingAction={isProcessingAction}
                >
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                            placeholder="Buscar orçamentos..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 w-64"
                        />
                    </div>
                </ColoredPageHeader>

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
        </ModernLayout>
    );
};

export default Orcamentos;

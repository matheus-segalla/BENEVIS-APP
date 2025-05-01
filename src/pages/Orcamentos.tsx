import React, { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Budget, BudgetItem } from "@/types/budget";
import BudgetsTable from "@/components/budget/BudgetsTable";
import SearchBar from "@/components/orders/SearchBar";
import DeleteBudgetDialog from "@/components/budget/DeleteBudgetDialog";
import ViewBudgetDialog from "@/components/budget/ViewBudgetDialog";
import EditBudgetDialog from "@/components/budget/EditBudgetDialog";

const Orcamentos = () => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingBudget, setEditingBudget] = useState<Budget | undefined>();
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [filteredBudgets, setFilteredBudgets] = useState<Budget[]>([]);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [viewingBudget, setViewingBudget] = useState<Budget | undefined>();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
    const [isProcessingAction, setIsProcessingAction] = useState(false);

    const loadBudgets = async () => {
        const { data, error } = await supabase.from("budgets").select("*");

        if (error) {
            toast.error("Erro ao carregar orçamentos");
            console.error(error);
            return;
        }

        if (data) {
            const parsed = data.map((b) => ({
                ...b,
                order_date: new Date(b.order_date),
                validity_date: new Date(b.validity_date),
            }));
            setBudgets(parsed);
        }
    };

    useEffect(() => {
        loadBudgets();
    }, []);

    useEffect(() => {
        setFilteredBudgets(
            budgets.filter((b) =>
                b.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
            )
        );
    }, [searchTerm, budgets]);

    const handleEditBudget = async (budget: Budget) => {
        setIsProcessingAction(true);
        const { data: items, error } = await supabase
            .from("budget_items")
            .select("*")
            .eq("budget_id", budget.id);

        if (error) {
            toast.error("Erro ao carregar itens do orçamento");
            setIsProcessingAction(false);
            return;
        }

        setEditingBudget({ ...budget, items: (items || []) as BudgetItem[] });
        setIsDialogOpen(true);
        setIsProcessingAction(false);
    };

    const handleViewBudget = (budget: Budget) => {
        setViewingBudget(budget);
        setIsViewDialogOpen(true);
    };

    const handleDeleteBudget = (budgetId: string) => {
        setSelectedBudgetId(budgetId);
        setIsDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!selectedBudgetId) return;

        const { error } = await supabase
            .from("budgets")
            .delete()
            .eq("id", selectedBudgetId);
        if (error) {
            toast.error("Erro ao excluir orçamento");
        } else {
            toast.success("Orçamento excluído com sucesso!");
            setBudgets((prev) => prev.filter((b) => b.id !== selectedBudgetId));
        }
        setIsDeleteDialogOpen(false);
        setSelectedBudgetId(null);
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setEditingBudget(undefined);
        loadBudgets();
    };

    return (
        <Layout>
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">Orçamentos</h1>
                    <Button
                        onClick={() => {
                            setEditingBudget(undefined);
                            setIsDialogOpen(true);
                        }}
                        disabled={isProcessingAction}
                    >
                        Novo Orçamento
                    </Button>
                </div>

                <SearchBar
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                    placeholder="Buscar por nome do cliente..."
                />

                <BudgetsTable
                    budgets={filteredBudgets}
                    onViewBudget={handleViewBudget}
                    onEditBudget={handleEditBudget}
                    onDeleteBudget={handleDeleteBudget}
                    isProcessingAction={isProcessingAction}
                />

                <EditBudgetDialog
                    isOpen={isDialogOpen}
                    onOpenChange={setIsDialogOpen}
                    budget={editingBudget}
                    onSubmitSuccess={handleCloseDialog}
                    isProcessingAction={isProcessingAction}
                />

                <ViewBudgetDialog
                    isOpen={isViewDialogOpen}
                    onOpenChange={setIsViewDialogOpen}
                    budget={viewingBudget}
                />

                <DeleteBudgetDialog
                    isOpen={isDeleteDialogOpen}
                    onOpenChange={setIsDeleteDialogOpen}
                    onConfirmDelete={handleConfirmDelete}
                />
            </div>
        </Layout>
    );
};

export default Orcamentos;
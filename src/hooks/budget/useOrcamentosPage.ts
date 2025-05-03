
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Budget, BudgetItem } from "@/types/budget";

export const useOrcamentosPage = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | undefined>();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredBudgets, setFilteredBudgets] = useState<Budget[]>([]);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [viewingBudget, setViewingBudget] = useState<Budget | undefined>();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [isManualClient, setIsManualClient] = useState(false);

  const { budgets, loadBudgets, deleteBudget } = useData();

  useEffect(() => {
    loadBudgets();
  }, []);

  useEffect(() => {
    setFilteredBudgets(
      budgets?.filter((b) =>
        b.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
      ) || []
    );
  }, [searchTerm, budgets]);

  const fetchBudgetItems = async (budget: Budget) => {
    setIsProcessingAction(true);
    try {
      // Verifica se a coluna de observação existe
      const { data: columnInfo, error: columnCheckError } = await supabase
        .from('budget_items')
        .select('observation')
        .limit(0);
          
      // Se houver um erro, a coluna provavelmente não existe
      const hasObservationColumn = !columnCheckError;
      
      // Monta a query baseada na existência da coluna
      let query = supabase
        .from("budget_items")
        .select("id, product_id, quantity, unit_price");
          
      // Inclui observation na query somente se a coluna existir
      if (hasObservationColumn) {
        query = supabase
          .from("budget_items")
          .select("id, product_id, quantity, unit_price, observation");
      }
      
      // Executa a query
      const { data: items, error } = await query.eq("budget_id", budget.id);

      if (error) {
        toast.error("Erro ao carregar itens do orçamento");
        return null;
      }

      // Processa os itens para incluir a observação de forma segura
      const budgetItems = (items || []).map(item => {
        const baseItem = {
          id: item.id,
          budget_id: budget.id,
          product_id: item.product_id,
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
          created_at: new Date().toISOString(),
        };

        // Adiciona a observação apenas se ela existir no item
        if (hasObservationColumn && item && typeof item === 'object' && 'observation' in item) {
          return { ...baseItem, observation: item.observation };
        }

        return { ...baseItem, observation: undefined };
      });

      return budgetItems as BudgetItem[];
    } catch (error) {
      console.error("Erro ao carregar orçamento:", error);
      toast.error("Erro ao carregar informações do orçamento");
      return null;
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleEditBudget = async (budget: Budget) => {
    const budgetItems = await fetchBudgetItems(budget);
    if (budgetItems) {
      setEditingBudget({ ...budget, items: budgetItems });
      setIsDialogOpen(true);
    }
  };

  const handleViewBudget = async (budget: Budget) => {
    const budgetItems = await fetchBudgetItems(budget);
    if (budgetItems) {
      setViewingBudget({ ...budget, items: budgetItems });
      setIsViewDialogOpen(true);
    }
  };

  const handleDeleteBudget = (budgetId: string) => {
    setSelectedBudgetId(budgetId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedBudgetId) return;

    const success = await deleteBudget(selectedBudgetId);
    if (!success) {
      toast.error("Erro ao excluir orçamento");
    }
    
    setIsDeleteDialogOpen(false);
    setSelectedBudgetId(null);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingBudget(undefined);
    loadBudgets();
  };

  const handleNewBudget = () => {
    setEditingBudget(undefined);
    setIsDialogOpen(true);
  };

  return {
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
  };
};

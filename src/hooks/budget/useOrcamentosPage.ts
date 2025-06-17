
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import type { Budget } from "@/types/budget";

export const useOrcamentosPage = () => {
  const { 
    budgets, 
    products, 
    loadBudgets,
    deleteBudget,
    isBudgetsLoading 
  } = useData();
  
  const [isCreateBudgetDialogOpen, setIsCreateBudgetDialogOpen] = useState(false);
  const [isViewBudgetDialogOpen, setIsViewBudgetDialogOpen] = useState(false);
  const [isEditBudgetDialogOpen, setIsEditBudgetDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [viewingBudget, setViewingBudget] = useState<Budget | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  // Carregar dados dos orçamentos quando o componente montar
  useEffect(() => {
    const fetchBudgets = async () => {
      await loadBudgets();
    };
    
    fetchBudgets();
  }, []);

  const selectedBudget = selectedBudgetId 
    ? budgets.find(b => b.id === selectedBudgetId)
    : null;

  // Filtrar orçamentos com base no termo de pesquisa
  const filteredBudgets = searchTerm
    ? budgets.filter(budget => 
        budget.customer_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : budgets;

  // Manipuladores de gerenciamento de orçamento
  const handleNewBudget = () => {
    setIsCreateBudgetDialogOpen(true);
  };

  const handleEditBudget = (budget: Budget) => {
    console.log("Editando orçamento:", budget);
    setEditingBudget(budget);
    setIsEditBudgetDialogOpen(true);
  };

  const handleViewBudget = (budget: Budget) => {
    setViewingBudget(budget);
    setIsViewBudgetDialogOpen(true);
  };

  const handleDeleteBudget = (budgetId: string) => {
    setSelectedBudgetId(budgetId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedBudgetId) {
      setIsProcessingAction(true);
      try {
        const success = await deleteBudget(selectedBudgetId);
        if (success) {
          toast.success("Orçamento excluído com sucesso");
        }
      } catch (error) {
        console.error("Erro ao excluir orçamento:", error);
        toast.error("Erro ao excluir orçamento");
      } finally {
        setIsProcessingAction(false);
        setIsDeleteDialogOpen(false);
        setSelectedBudgetId(null);
      }
    }
  };

  const handleCloseDialog = () => {
    setIsCreateBudgetDialogOpen(false);
    setIsEditBudgetDialogOpen(false);
    setIsViewBudgetDialogOpen(false);
    setEditingBudget(null);
    setViewingBudget(null);
  };

  // Constantes para paginação
  const BUDGETS_PER_PAGE = 6;
  const totalPages = Math.ceil(filteredBudgets.length / BUDGETS_PER_PAGE);
  
  // Orçamentos paginados
  const paginatedBudgets = filteredBudgets.slice(
    (currentPage - 1) * BUDGETS_PER_PAGE,
    currentPage * BUDGETS_PER_PAGE
  );

  return {
    budgets,
    products,
    isLoading: isBudgetsLoading,
    isCreateBudgetDialogOpen,
    setIsCreateBudgetDialogOpen,
    isViewBudgetDialogOpen,
    setIsViewBudgetDialogOpen,
    isEditBudgetDialogOpen,
    setIsEditBudgetDialogOpen,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen,
    selectedBudgetId,
    setSelectedBudgetId,
    selectedBudget,
    searchTerm,
    setSearchTerm,
    filteredBudgets,
    paginatedBudgets,
    currentPage,
    setCurrentPage,
    totalPages,
    editingBudget,
    viewingBudget,
    isProcessingAction,
    handleEditBudget,
    handleViewBudget,
    handleDeleteBudget,
    handleConfirmDelete,
    handleCloseDialog,
    handleNewBudget,
    // Para consistência com props de componente
    isDialogOpen: isCreateBudgetDialogOpen || isEditBudgetDialogOpen,
    setIsDialogOpen: (open: boolean) => {
      if (!open) {
        setIsCreateBudgetDialogOpen(false);
        setIsEditBudgetDialogOpen(false);
      } else if (editingBudget) {
        setIsEditBudgetDialogOpen(true);
      } else {
        setIsCreateBudgetDialogOpen(true);
      }
    }
  };
};

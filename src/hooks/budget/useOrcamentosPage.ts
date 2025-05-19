
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import { differenceInDays } from "date-fns";
import type { Budget } from "@/types/budget";

export const useOrcamentosPage = () => {
  const { 
    budgets = [], 
    products = [], 
    loadBudgets,
    deleteBudget,
    isBudgetsLoading = false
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

  // Carregar dados dos orçamentos e limpar orçamentos antigos quando o componente montar
  useEffect(() => {
    const fetchBudgets = async () => {
      try {
        if (loadBudgets) {
          await loadBudgets();
        }
        checkAndDeleteOldBudgets();
      } catch (error) {
        console.error("Erro ao carregar orçamentos:", error);
        toast.error("Erro ao carregar orçamentos");
      }
    };
    
    fetchBudgets();
    
    // Verificar e excluir orçamentos antigos a cada 1 hora
    const interval = setInterval(checkAndDeleteOldBudgets, 60 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [loadBudgets]);

  // Função para verificar e excluir orçamentos com mais de 10 dias
  const checkAndDeleteOldBudgets = async () => {
    if (!budgets || !deleteBudget) return;
    
    const today = new Date();
    const oldBudgets = budgets.filter(budget => {
      if (!budget.order_date) return false;
      
      const budgetDate = budget.order_date instanceof Date 
        ? budget.order_date 
        : new Date(budget.order_date);
      return differenceInDays(today, budgetDate) > 10;
    });
    
    if (oldBudgets.length > 0) {
      let deletedCount = 0;
      
      for (const budget of oldBudgets) {
        if (budget.id) {
          try {
            const success = await deleteBudget(budget.id);
            if (success) deletedCount++;
          } catch (error) {
            console.error("Erro ao excluir orçamento antigo:", error);
          }
        }
      }
      
      if (deletedCount > 0) {
        toast.info(`${deletedCount} orçamento(s) com mais de 10 dias foram automaticamente excluídos.`);
      }
    }
  };

  const selectedBudget = selectedBudgetId && budgets
    ? budgets.find(b => b.id === selectedBudgetId)
    : null;

  // Filtrar orçamentos com base no termo de pesquisa
  const filteredBudgets = searchTerm && budgets
    ? budgets.filter(budget => 
        budget.customer_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : budgets || [];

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
    if (selectedBudgetId && deleteBudget) {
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

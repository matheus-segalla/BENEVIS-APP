
import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import type { Budget } from "@/types/budget";

export const useOrcamentosPage = () => {
  const { 
    budgets, 
    products, 
    loadBudgets,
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

  // Load budgets data on component mount
  useEffect(() => {
    const fetchBudgets = async () => {
      await loadBudgets();
    };
    
    fetchBudgets();
  }, []);

  const selectedBudget = selectedBudgetId 
    ? budgets.find(b => b.id === selectedBudgetId)
    : null;

  // Filter budgets based on search term
  const filteredBudgets = searchTerm
    ? budgets.filter(budget => 
        budget.customer_name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : budgets;

  // Budget management handlers
  const handleNewBudget = () => {
    setIsCreateBudgetDialogOpen(true);
  };

  const handleEditBudget = (budget: Budget) => {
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
    // The actual delete logic would be handled in the dialog component
    setIsDeleteDialogOpen(false);
  };

  const handleCloseDialog = () => {
    setIsCreateBudgetDialogOpen(false);
    setIsEditBudgetDialogOpen(false);
    setIsViewBudgetDialogOpen(false);
    setEditingBudget(null);
    setViewingBudget(null);
  };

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
    editingBudget,
    viewingBudget,
    isProcessingAction,
    handleEditBudget,
    handleViewBudget,
    handleDeleteBudget,
    handleConfirmDelete,
    handleCloseDialog,
    handleNewBudget,
    // For consistency with component props
    isDialogOpen: isCreateBudgetDialogOpen,
    setIsDialogOpen: setIsCreateBudgetDialogOpen
  };
};


import { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";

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
    selectedBudget
  };
};

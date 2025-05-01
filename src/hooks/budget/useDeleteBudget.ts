
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Budget } from "@/types/budget";

export const useDeleteBudget = (
  budgets: Budget[],
  setBudgets: (budgets: Budget[]) => void
) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteBudget = async (budgetId: string): Promise<boolean> => {
    setIsDeleting(true);
    
    try {
      // Delete budget items first
      const { error: itemsError } = await supabase
        .from("budget_items")
        .delete()
        .eq("budget_id", budgetId);

      if (itemsError) {
        console.error("Erro ao excluir itens do orçamento:", itemsError);
        toast.error("Erro ao excluir itens do orçamento");
        return false;
      }

      // Then delete the budget
      const { error: budgetError } = await supabase
        .from("budgets")
        .delete()
        .eq("id", budgetId);

      if (budgetError) {
        console.error("Erro ao excluir orçamento:", budgetError);
        toast.error("Erro ao excluir orçamento");
        return false;
      }

      // Update local state
      setBudgets(budgets.filter((budget) => budget.id !== budgetId));
      
      toast.success("Orçamento excluído com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro inesperado ao excluir orçamento:", error);
      toast.error("Erro inesperado ao excluir orçamento");
      return false;
    } finally {
      setIsDeleting(false);
    }
  };

  return { deleteBudget, isDeleting };
};

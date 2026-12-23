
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
      const { error: budgetError } = await supabase.rpc("delete_budget_atomic", {
        p_budget_id: budgetId,
      });

      if (budgetError) {
        console.error("Erro ao excluir orçamento:", budgetError);
        toast.error("Erro ao excluir orçamento", {
          description: budgetError.message,
        });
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


import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Budget, BudgetItem } from "@/types/budget";

export const useUpdateBudget = (loadBudgets: () => Promise<void>) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const updateBudget = async (
    budgetId: string,
    budgetData: Partial<Budget>,
    items: BudgetItem[]
  ): Promise<boolean> => {
    setIsUpdating(true);

    try {
      // Update budget
      const { error: budgetError } = await supabase
        .from("budgets")
        .update({
          customer_name: budgetData.customer_name,
          customer_phone: budgetData.customer_phone,
          customer_address: budgetData.customer_address,
          order_date: budgetData.order_date instanceof Date ? budgetData.order_date.toISOString() : budgetData.order_date,
          validity_date: budgetData.validity_date instanceof Date ? budgetData.validity_date.toISOString() : budgetData.validity_date,
          observations: budgetData.observations,
          total: budgetData.total,
        })
        .eq("id", budgetId);

      if (budgetError) {
        console.error("Erro ao atualizar orçamento:", budgetError);
        toast.error("Erro ao atualizar orçamento");
        return false;
      }

      // Delete existing items
      const { error: deleteError } = await supabase
        .from("budget_items")
        .delete()
        .eq("budget_id", budgetId);

      if (deleteError) {
        console.error("Erro ao excluir itens antigos do orçamento:", deleteError);
        toast.error("Erro ao atualizar itens do orçamento");
        return false;
      }

      // Add new items
      if (items.length > 0) {
        // Create properly formatted items without id and created_at (these will be auto-generated)
        const budgetItems = items.map(item => ({
          budget_id: budgetId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          observation: item.observation, // Make sure observation is included here
        }));

        const { error: itemsError } = await supabase
          .from("budget_items")
          .insert(budgetItems);

        if (itemsError) {
          console.error("Erro ao adicionar novos itens ao orçamento:", itemsError);
          toast.error("Erro ao atualizar itens do orçamento");
          return false;
        }
      }

      toast.success("Orçamento atualizado com sucesso!");
      await loadBudgets();
      
      return true;
    } catch (error) {
      console.error("Erro inesperado ao atualizar orçamento:", error);
      toast.error("Erro inesperado ao atualizar orçamento");
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  return { updateBudget, isUpdating };
};

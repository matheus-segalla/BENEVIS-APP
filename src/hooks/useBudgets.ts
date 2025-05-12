import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Budget, BudgetItem, DraftBudgetItem } from '@/types/budget';
import { toast } from 'sonner';

export const useBudgets = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadBudgets = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Erro ao carregar orçamentos:", error);
        toast.error("Erro ao carregar orçamentos");
        return;
      }

      if (data) {
        setBudgets(data);
      }
    } catch (error) {
      console.error("Erro ao carregar orçamentos:", error);
      toast.error("Erro ao carregar orçamentos");
    } finally {
      setIsLoading(false);
    }
  };

  const addBudget = async (
    budgetData: {
      customer_name: string;
      customer_phone: string;
      customer_address: string;
      order_date: Date;
      validity_date: Date;
      observations?: string;
    },
    items: DraftBudgetItem[],
    total: number
  ): Promise<boolean> => {
    try {
      const { data: budget, error: budgetError } = await supabase
        .from('budgets')
        .insert([{
          customer_name: budgetData.customer_name,
          customer_phone: budgetData.customer_phone,
          customer_address: budgetData.customer_address,
          order_date: budgetData.order_date.toISOString(),
          validity_date: budgetData.validity_date.toISOString(),
          observations: budgetData.observations,
          total: total
        }])
        .select()
        .single();

      if (budgetError) {
        console.error("Erro ao adicionar orçamento:", budgetError);
        toast.error("Erro ao adicionar orçamento");
        return false;
      }

      if (items.length > 0) {
        const budgetItems = items.map(item => ({
          budget_id: budget.id,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          observation: item.observation
        }));

        const { error: itemsError } = await supabase
          .from('budget_items')
          .insert(budgetItems);

        if (itemsError) {
          console.error("Erro ao adicionar itens do orçamento:", itemsError);
          toast.error("Erro ao adicionar itens do orçamento");

          // Cleanup: delete the budget if items fail to insert
          await supabase.from('budgets').delete().eq('id', budget.id);
          return false;
        }
      }

      toast.success("Orçamento criado com sucesso!");
      await loadBudgets();
      return true;
    } catch (error) {
      console.error("Erro ao adicionar orçamento:", error);
      toast.error("Erro ao adicionar orçamento");
      return false;
    }
  };

  const updateBudget = async (
    budgetId: string,
    budgetData: Partial<Budget>,
    items: BudgetItem[]
  ): Promise<boolean> => {
    try {
      const { error: budgetError } = await supabase
        .from('budgets')
        .update({
          customer_name: budgetData.customer_name,
          customer_phone: budgetData.customer_phone,
          customer_address: budgetData.customer_address,
          order_date: budgetData.order_date ? budgetData.order_date.toISOString() : undefined,
          validity_date: budgetData.validity_date ? budgetData.validity_date.toISOString() : undefined,
          observations: budgetData.observations,
          total: budgetData.total
        })
        .eq('id', budgetId);

      if (budgetError) {
        console.error("Erro ao atualizar orçamento:", budgetError);
        toast.error("Erro ao atualizar orçamento");
        return false;
      }

      // Delete existing items and insert new ones
      const { error: deleteError } = await supabase
        .from('budget_items')
        .delete()
        .eq('budget_id', budgetId);

      if (deleteError) {
        console.error("Erro ao remover itens antigos do orçamento:", deleteError);
        toast.error("Erro ao atualizar orçamento");
        return false;
      }

      if (items.length > 0) {
        const budgetItems = items.map(item => ({
          budget_id: budgetId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          observation: item.observation
        }));

        const { error: itemsError } = await supabase
          .from('budget_items')
          .insert(budgetItems);

        if (itemsError) {
          console.error("Erro ao adicionar novos itens do orçamento:", itemsError);
          toast.error("Erro ao atualizar orçamento");
          return false;
        }
      }

      toast.success("Orçamento atualizado com sucesso!");
      await loadBudgets();
      return true;
    } catch (error) {
      console.error("Erro ao atualizar orçamento:", error);
      toast.error("Erro ao atualizar orçamento");
      return false;
    }
  };

  const deleteBudget = async (budgetId: string): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', budgetId);

      if (error) {
        console.error("Erro ao excluir orçamento:", error);
        toast.error("Erro ao excluir orçamento");
        return false;
      }

      // Optimistically update the state
      setBudgets(prevBudgets => prevBudgets.filter(budget => budget.id !== budgetId));
      toast.success("Orçamento excluído com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro ao excluir orçamento:", error);
      toast.error("Erro ao excluir orçamento");
      return false;
    }
  };

  return { 
    budgets,
    isLoading, 
    loadBudgets, 
    addBudget, 
    updateBudget, 
    deleteBudget 
  };
};

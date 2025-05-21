
import { useLoadBudgets } from './budget/useLoadBudgets';
import { useAddBudget } from './budget/useAddBudget';
import { useUpdateBudget } from './budget/useUpdateBudget';
import { useDeleteBudget } from './budget/useDeleteBudget';
import type { Budget, BudgetData, DraftBudgetItem } from '@/types/budget';

export const useBudgets = () => {
  const { budgets, setBudgets, loadBudgets } = useLoadBudgets();
  const { addBudget: addBudgetImpl } = useAddBudget(loadBudgets);
  const { updateBudget } = useUpdateBudget(loadBudgets);
  const { deleteBudget } = useDeleteBudget(budgets, setBudgets);

  // Wrap addBudget to ensure the correct return type
  const addBudget = async (
    budget: BudgetData, 
    items?: DraftBudgetItem[], 
    total?: number
  ): Promise<Budget | null> => {
    return addBudgetImpl(
      budget, 
      items || [], 
      total !== undefined ? total : 0
    );
  };

  return { budgets, loadBudgets, addBudget, updateBudget, deleteBudget };
};

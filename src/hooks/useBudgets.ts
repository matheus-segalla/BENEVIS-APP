
import { useLoadBudgets } from './budget/useLoadBudgets';
import { useAddBudget } from './budget/useAddBudget';
import { useUpdateBudget } from './budget/useUpdateBudget';
import { useDeleteBudget } from './budget/useDeleteBudget';

export const useBudgets = () => {
  const { budgets, setBudgets, loadBudgets } = useLoadBudgets();
  const { addBudget } = useAddBudget(loadBudgets);
  const { updateBudget } = useUpdateBudget(loadBudgets);
  const { deleteBudget } = useDeleteBudget(budgets, setBudgets);

  return { budgets, loadBudgets, addBudget, updateBudget, deleteBudget };
};

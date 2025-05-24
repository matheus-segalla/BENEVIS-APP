
import { useEffect } from "react";
import { useBudgetItems } from "./useBudgetItems";
import { useBudgetFormState } from "./useBudgetFormState";
import { useBudgetOperations } from "./useBudgetOperations";
import type { Budget, DraftBudgetItem } from "@/types/budget";
export { budgetSchema, type BudgetFormSchema } from "./budgetFormSchema";

interface UseBudgetFormProps {
  budget?: Budget;
  onSubmitSuccess: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isManualClient?: boolean;
  setIsManualClient?: (isManual: boolean) => void;
}

export const useBudgetForm = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
  isManualClient: externalIsManualClient,
  setIsManualClient: externalSetIsManualClient,
}: UseBudgetFormProps) => {
  // Form state management
  const {
    form,
    isManualClient,
    setIsManualClient,
    handleFormChange,
  } = useBudgetFormState({
    budget,
    setFormDirty,
    isManualClient: externalIsManualClient,
    setIsManualClient: externalSetIsManualClient,
  });

  // Budget items management
  const {
    items,
    addItem,
    updateItem,
    removeItem,
    resetItems,
    setItems,
    total,
  } = useBudgetItems();

  // Budget operations
  const {
    submitBudget,
    isProcessingAction,
  } = useBudgetOperations({
    budget,
    onSubmitSuccess,
    setFormDirty,
  });

  // Initialize items when budget changes
  useEffect(() => {
    if (budget?.items && budget.items.length > 0) {
      console.log("Setting budget items in useBudgetForm:", budget.items);
      
      // Convert BudgetItems to DraftBudgetItems
      const draftItems: DraftBudgetItem[] = budget.items.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.quantity * item.unit_price,
        observation: item.observation
      }));
      
      setItems(draftItems);
    }
  }, [budget, setItems]);

  // Submit handler
  const onSubmit = async (values: any) => {
    await submitBudget(values, items, total, resetItems, () => form.reset());
  };

  return {
    form,
    items,
    addItem,
    updateItem,
    removeItem,
    total,
    setItems,
    isManualClient,
    setIsManualClient,
    handleFormChange,
    onSubmit,
    isProcessingAction,
  };
};


import { useState } from "react";
import { toast } from "sonner";
import { useData } from "@/context/DataContext";
import { BudgetFormSchema } from "./budgetFormSchema";
import type { Budget, DraftBudgetItem } from "@/types/budget";

interface UseBudgetOperationsProps {
  budget?: Budget;
  onSubmitSuccess: () => void;
  setFormDirty?: (dirty: boolean) => void;
}

export const useBudgetOperations = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
}: UseBudgetOperationsProps) => {
  const { addBudget, updateBudget } = useData();
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const submitBudget = async (
    values: BudgetFormSchema,
    items: DraftBudgetItem[],
    total: number,
    resetItems: (items: DraftBudgetItem[]) => void,
    resetForm: () => void
  ) => {
    if (items.length === 0) {
      console.error("No items added to budget");
      toast.error("Por favor, adicione pelo menos um item ao orçamento.");
      return;
    }

    console.log("Form submitted with values:", values);
    console.log("Items:", items);
    console.log("Total:", total);

    setIsProcessingAction(true);
    try {
      // Using the current date for the fields
      const currentDate = new Date();

      if (budget?.id) {
        // Update existing budget
        console.log("Updating existing budget:", budget.id);
        const success = await updateBudget(
          budget.id,
          {
            customer_name: values.customer_name || "",
            customer_phone: values.customer_phone || "",
            customer_address: values.customer_address || "",
            observations: values.observations,
            seller: values.seller ?? null,
            order_date: currentDate,
            validity_date: currentDate,
            total
          },
          items.map(item => ({
            ...item,
            id: '', // Placeholder, will be replaced
            budget_id: budget.id,
            created_at: new Date().toISOString()
          }))
        );

        if (success) {
          resetItems([]);
          setFormDirty?.(false);
          onSubmitSuccess();
          console.log("Budget updated successfully");
        } else {
          console.error("Failed to update budget");
        }
      } else {
        // Create new budget
        console.log("Creating new budget");
        const success = await addBudget(
          {
            customer_name: values.customer_name,
            customer_phone: values.customer_phone,
            customer_address: values.customer_address,
            order_date: currentDate,
            validity_date: currentDate,
            observations: values.observations,
            seller: values.seller
          },
          items,
          total
        );

        if (success) {
          resetForm();
          resetItems([]);
          setFormDirty?.(false);
          onSubmitSuccess();
          console.log("Budget created successfully");
        } else {
          console.error("Failed to create budget");
        }
      }
    } catch (error) {
      console.error("Error in submit handler:", error);
    } finally {
      setIsProcessingAction(false);
    }
  };

  return {
    submitBudget,
    isProcessingAction,
  };
};

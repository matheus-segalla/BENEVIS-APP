
import React, { useEffect } from "react";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import { useBudgetForm, budgetSchema } from "@/hooks/budget/useBudgetForm";
import type { Budget } from "@/types/budget";
import BudgetFormContent from "./BudgetFormContent";

export { budgetSchema };
export type { BudgetFormSchema } from "@/hooks/budget/useBudgetForm";

interface BudgetFormProps {
  budget?: Budget;
  onSubmitSuccess: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  hideSubmitButtons?: boolean;
}

const BudgetForm: React.FC<BudgetFormProps> = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction = false,
  hideSubmitButtons = false,
}) => {
  const { customers, products } = useData();
  const {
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
  } = useBudgetForm({
    budget,
    onSubmitSuccess,
    setFormDirty,
  });

  useEffect(() => {
    // Initialize items from the budget if available
    if (budget?.items) {
      const draftItems = budget.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.quantity * item.unit_price,
      }));
      setItems(draftItems);
    }
  }, [budget, setItems]);

  return (
    <Form {...form}>
      <form id="budget-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <BudgetFormContent 
          form={form}
          customers={customers}
          products={products}
          items={items}
          addItem={addItem}
          removeItem={removeItem}
          updateItem={updateItem}
          total={total}
          handleFormChange={handleFormChange}
          isManualClient={isManualClient}
          setIsManualClient={setIsManualClient}
          isProcessingAction={isProcessingAction}
          budget={budget}
          hideSubmitButtons={hideSubmitButtons}
        />
      </form>
    </Form>
  );
};

export default BudgetForm;

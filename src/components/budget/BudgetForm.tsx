
import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import { useBudgetForm } from "@/hooks/budget/useBudgetForm";
import BudgetFormContent from "./BudgetFormContent";
import type { Budget } from "@/types/budget";

interface BudgetFormProps {
  budget?: Budget;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  hideSubmitButtons?: boolean;
}

export const budgetSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  observations: z.string().optional(),
});

export type BudgetFormSchema = z.infer<typeof budgetSchema>;

const BudgetForm: React.FC<BudgetFormProps> = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  hideSubmitButtons = false,
}) => {
  const { customers, products } = useData();

  // Use our custom hook for form logic
  const {
    form,
    items,
    addItem,
    updateItem,
    removeItem,
    total,
    isManualClient,
    setIsManualClient,
    handleFormChange,
    onSubmit,
    isProcessingAction: isSubmitting
  } = useBudgetForm({
    budget,
    onSubmitSuccess,
    setFormDirty,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
          isProcessingAction={isProcessingAction || isSubmitting}
          budget={budget}
          hideSubmitButtons={hideSubmitButtons}
        />
      </form>
    </Form>
  );
};

export default BudgetForm;

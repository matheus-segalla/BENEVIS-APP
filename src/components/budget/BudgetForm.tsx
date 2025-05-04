
import React from "react";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import CustomerSection from "@/components/orders/CustomerSection";
import BudgetItemSelector from "./BudgetItemSelector";
import BudgetItemsList from "./BudgetItemsList ";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";
import { useBudgetSubmit } from "@/hooks/budget/useBudgetSubmit";
import { useData } from "@/context/DataContext";
import BudgetActionButtons from "./BudgetActionButtons";
import type { Budget } from "@/types/budget";
import BudgetObservationsField from "./BudgetObservationsField";
import { useBudgetForm } from "@/hooks/budget/useBudgetForm";

interface BudgetFormProps {
  budget?: Budget;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  isManualClient?: boolean;
  setIsManualClient?: (isManual: boolean) => void;
}

const BudgetForm: React.FC<BudgetFormProps> = ({
  budget,
  onSubmitSuccess = () => {},
  setFormDirty,
  isProcessingAction,
  isManualClient: initialIsManualClient,
  setIsManualClient: externalSetIsManualClient
}) => {
  const { customers, products } = useData();
  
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
    isProcessingAction: formIsProcessing
  } = useBudgetForm({
    budget,
    onSubmitSuccess,
    setFormDirty,
    isManualClient: initialIsManualClient,
    setIsManualClient: externalSetIsManualClient
  });

  const formatToCurrency = (amount: number) => {
    return amount.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} id="budget-form" className="space-y-3">
        <CustomerSection
          form={form}
          customers={customers}
          onFormChange={handleFormChange}
          onManualChange={setIsManualClient}
          isManualClient={isManualClient}
        />

        <BudgetObservationsField
          form={form}
          onChange={handleFormChange}
        />

        <div className="space-y-3">
          <BudgetItemSelector
            products={products}
            onAddItem={(newItem) => {
              addItem(newItem);
              handleFormChange();
              return true;
            }}
          />

          <BudgetItemsList
            items={items}
            products={products}
            onRemoveItem={(index) => {
              removeItem(index);
              handleFormChange();
            }}
            onUpdateItem={(index, updatedFields) => {
              updateItem(index, updatedFields);
              handleFormChange();
            }}
          />
        </div>
        
        <div className="flex justify-between items-center">
          <div>
            <div className="text-lg font-semibold">Total: {formatToCurrency(total)}</div>
          </div>
          <BudgetActionButtons 
            isSubmitting={isProcessingAction || formIsProcessing} 
            isEditing={!!budget} 
            budget={budget}
          />
        </div>
      </form>
    </Form>
  );
};

export default BudgetForm;


import React from "react";
import { UseFormReturn } from "react-hook-form";
import { toast } from "sonner"; 

import CustomerSection from "../orders/CustomerSection";
import BudgetObservationsField from "./BudgetObservationsField";
import BudgetItemSelector from "./BudgetItemSelector";
import BudgetItemsList from "./BudgetItemsList ";
import BudgetActionButtons from "./BudgetActionButtons";
import { Separator } from "@/components/ui/separator";

import type { Product, Customer } from "@/types/models";
import type { DraftBudgetItem, Budget } from "@/types/budget";
import type { BudgetFormSchema } from "@/hooks/budget/useBudgetForm";

interface BudgetFormContentProps {
  form: UseFormReturn<BudgetFormSchema>;
  customers: Customer[];
  products: Product[];
  items: DraftBudgetItem[];
  addItem: (item: DraftBudgetItem) => void;
  removeItem: (index: number) => void;
  updateItem: (index: number, updates: Partial<DraftBudgetItem>) => void;
  total: number;
  handleFormChange: () => void;
  isManualClient: boolean;
  setIsManualClient: (isManual: boolean) => void;
  isProcessingAction: boolean;
  budget?: Budget;
  hideSubmitButtons: boolean;
}

const BudgetFormContent: React.FC<BudgetFormContentProps> = ({
  form,
  customers,
  products,
  items,
  addItem,
  removeItem,
  updateItem,
  total,
  handleFormChange,
  isManualClient,
  setIsManualClient,
  isProcessingAction,
  budget,
  hideSubmitButtons
}) => {
  return (
    <>
      <div className="space-y-2">
        <CustomerSection
          form={form}
          customers={customers}
          onManualChange={setIsManualClient}
          onFormChange={handleFormChange}
          isManualClient={isManualClient}
        />

        {/* Horizontal separator between customer info and budget sections */}
        <Separator className="my-2 bg-gray-300" />

        <BudgetObservationsField 
          form={form} 
          onChange={handleFormChange} 
        />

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

        <div className="text-right font-bold text-lg">Total: R$ {total.toFixed(2)}</div>

        {!hideSubmitButtons && (
          <BudgetActionButtons
            isSubmitting={isProcessingAction}
            isEditing={!!budget?.id}
            budget={budget}
          />
        )}
      </div>
    </>
  );
};

export default BudgetFormContent;

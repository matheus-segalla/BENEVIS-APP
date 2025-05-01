
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { toast } from "sonner"; 

import CustomerSection from "../orders/CustomerSection";
import BudgetObservationsField from "./BudgetObservationsField";
import BudgetItemSelector from "./BudgetItemSelector";
import BudgetItemsList from "./BudgetItemsList ";
import BudgetActionButtons from "./BudgetActionButtons";
import BudgetSummary from "./details/BudgetSummary";

import type { Product, Customer } from "@/types/models";
import type { DraftBudgetItem, Budget } from "@/types/budget";
import type { BudgetFormSchema } from "./BudgetForm";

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
    <div className="flex flex-col h-full">
      <div className="space-y-3 mb-3">
        <CustomerSection
          form={form}
          customers={customers}
          onManualChange={setIsManualClient}
          onFormChange={handleFormChange}
          compactMode={true}
        />

        <BudgetObservationsField 
          form={form} 
          onChange={handleFormChange} 
          compactMode={true}
        />

        <BudgetItemSelector
          products={products}
          onAddItem={(newItem) => {
            addItem(newItem);
            handleFormChange();
            return true;
          }}
        />
      </div>

      <div className="flex-1 overflow-auto">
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

      <div className="flex justify-between items-center mt-4 pt-3 border-t bg-white">
        <BudgetSummary total={total} />

        {!hideSubmitButtons && (
          <BudgetActionButtons
            isSubmitting={isProcessingAction}
            isEditing={!!budget?.id}
            budget={budget}
          />
        )}
      </div>
    </div>
  );
};

export default BudgetFormContent;

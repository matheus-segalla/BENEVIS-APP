
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import CustomerSection from "@/components/orders/CustomerSection";
import BudgetItemSelector from "./BudgetItemSelector";
import BudgetItemsList from "./BudgetItemsList ";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";
import { useData } from "@/context/DataContext";
import BudgetActionButtons from "./BudgetActionButtons";
import type { Budget } from "@/types/budget";
import BudgetObservationsField from "./BudgetObservationsField";
import { useBudgetForm } from "@/hooks/budget/useBudgetForm";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import SellerSelect from "@/components/shared/SellerSelect";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";

interface BudgetFormProps {
  budget?: Budget;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  isManualClient?: boolean;
  setIsManualClient?: (isManual: boolean) => void;
  hideSubmitButtons?: boolean;
  onTotalChange?: (total: number) => void;
}

const BudgetForm: React.FC<BudgetFormProps> = ({
  budget,
  onSubmitSuccess = () => {},
  setFormDirty,
  isProcessingAction,
  isManualClient: initialIsManualClient,
  setIsManualClient: externalSetIsManualClient,
  hideSubmitButtons = false,
  onTotalChange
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

  // Update the parent component with the total whenever it changes
  useEffect(() => {
    if (onTotalChange) {
      onTotalChange(total);
    }
  }, [total, onTotalChange]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} id="budget-form" className="space-y-6">
        <Card className="p-4 shadow-md border-blue-100">
          <div className="space-y-4">
            <CustomerSection
              form={form}
              customers={customers}
              onFormChange={handleFormChange}
              onManualChange={setIsManualClient}
              isManualClient={isManualClient}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="seller"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vendedor *</FormLabel>
                    <FormControl>
                      <SellerSelect
                        value={field.value}
                        onChange={(value) => {
                          field.onChange(value);
                          handleFormChange();
                        }}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex-1">
                <BudgetObservationsField
                  form={form}
                  onChange={handleFormChange}
                />
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <BudgetItemSelector
            products={products}
            onAddItem={(newItem) => {
              addItem(newItem);
              handleFormChange();
              return true;
            }}
          />

          <Card className="p-4 shadow-md border-blue-100">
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
          </Card>
        </div>
        
        {!hideSubmitButtons && (
          <Card className="p-4 shadow-md border-blue-100">
            <div className="flex justify-between items-center">
              <div className="text-lg font-semibold text-blue-800">Total: R$ {total.toFixed(2)}</div>
              <BudgetActionButtons 
                isSubmitting={isProcessingAction || formIsProcessing} 
                isEditing={!!budget} 
                budget={budget}
              />
            </div>
          </Card>
        )}
      </form>
    </Form>
  );
};

export default BudgetForm;

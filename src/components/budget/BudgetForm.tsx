
import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import CustomerSection from "@/components/orders/CustomerSection";
import BudgetItemSelector from "./BudgetItemSelector";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";
import BudgetItemsList from "./BudgetItemsList ";
import { useBudgetSubmit } from "@/hooks/budget/useBudgetSubmit";
import { useData } from "@/context/DataContext";
import BudgetActionButtons from "./BudgetActionButtons";
import type { Budget } from "@/types/budget";
import BudgetObservationsField from "./BudgetObservationsField";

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
  order_date: z.date(),
  validity_date: z.date(),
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
  const { customers, products, addBudget, updateBudget } = useData();
  const [isManualClient, setIsManualClient] = React.useState(false);

  // Pass budget items to useBudgetItems if they exist
  const { items, total, addItem, removeItem, updateItem, resetItems } = useBudgetItems();
  const { isSubmitting, saveBudget } = useBudgetSubmit();

  const form = useForm<BudgetFormSchema>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      customer_name: budget?.customer_name || "",
      customer_phone: budget?.customer_phone || "",
      customer_address: budget?.customer_address || "",
      order_date: budget?.order_date ? new Date(budget.order_date) : new Date(),
      validity_date: budget?.validity_date ? new Date(budget.validity_date) : new Date(),
      observations: budget?.observations || "",
    },
  });

  React.useEffect(() => {
    if (budget?.items) {
      // Pass budget items to resetItems
      resetItems(budget.items);
    }
  }, [budget]);

  const handleFormChange = () => {
    setFormDirty?.(true);
  };

  const formatToCurrency = (amount: number) => {
    return amount.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  };

  const onSubmit = async (values: BudgetFormSchema) => {
    try {
      const budgetId = await saveBudget(values, items);
      if (budgetId) {
        resetItems([]);
        setFormDirty?.(false);
        if (onSubmitSuccess) {
          onSubmitSuccess();
        }
      }
    } catch (error) {
      console.error("Error submitting budget:", error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} id="budget-form" className="flex flex-col h-full">
        <div className="space-y-4">
          <CustomerSection
            form={form}
            customers={customers}
            onFormChange={handleFormChange}
            onManualChange={setIsManualClient}
            compactMode={true} // Add compact mode for reduced padding
          />

          <BudgetObservationsField
            form={form}
            onChange={handleFormChange}
            compactMode={true} // Add compact mode for reduced padding
          />

          <div className="mb-2">
            <BudgetItemSelector
              products={products}
              onAddItem={(newItem) => {
                addItem(newItem);
                handleFormChange();
                return true;
              }}
            />
          </div>

          <div className="overflow-hidden">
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
        </div>
        
        <div className="flex justify-between items-center sticky bottom-0 bg-white pt-4 border-t mt-4">
          <div>
            <div className="text-lg font-semibold">Total: {formatToCurrency(total)}</div>
          </div>
          {!hideSubmitButtons && (
            <BudgetActionButtons 
              isSubmitting={isSubmitting} 
              isEditing={!!budget} 
              budget={budget}
            />
          )}
        </div>
      </form>
    </Form>
  );
};

export default BudgetForm;

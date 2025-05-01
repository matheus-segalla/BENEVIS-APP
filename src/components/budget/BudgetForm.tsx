import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import CustomerSection from "@/components/orders/CustomerSection";
import BudgetItemSelector from "./BudgetItemSelector";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";
import BudgetItemsList from "./BudgetItemsList";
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
}

const formSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  order_date: z.date(),
  validity_date: z.date(),
  observations: z.string().optional(),
});

const BudgetForm: React.FC<BudgetFormProps> = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
}) => {
  const { customers, products, addBudget, updateBudget } = useData();
  const [isManualClient, setIsManualClient] = React.useState(false);

  const { items, total, addItem, removeItem, updateItem, resetItems } = useBudgetItems(budget?.items || []);
  const { isSubmitting, submitBudget } = useBudgetSubmit({ addBudget, updateBudget });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const success = await submitBudget(
      {
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        customer_address: values.customer_address,
        order_date: values.order_date,
        validity_date: values.validity_date,
        observations: values.observations,
      },
      items,
      total,
      budget?.id
    );

    if (success) {
      resetItems([]);
      setFormDirty?.(false);
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} id="budget-form" className="space-y-6">
        <CustomerSection
          form={form}
          customers={customers}
          onFormChange={handleFormChange}
          onManualChange={setIsManualClient}
        />

        <BudgetObservationsField
          form={form}
          onFormChange={handleFormChange}
        />

        <div className="space-y-4">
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
            <div className="text-lg font-semibold">Total: R${formatToCurrency(total)}</div>
          </div>
          <BudgetActionButtons 
            isSubmitting={isSubmitting} 
            isEditing={!!budget} 
            budget={budget}
          />
        </div>
      </form>
    </Form>
  );
};

export default BudgetForm;

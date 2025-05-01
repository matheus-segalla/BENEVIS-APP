
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";

import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";
import BudgetFormContent from "./BudgetFormContent";

export const schema = z.object({
  customer_name: z.string().min(1, "Nome obrigatório"),
  customer_phone: z.string().min(1, "Telefone obrigatório"),
  customer_address: z.string().min(1, "Endereço obrigatório"),
  observations: z.string().optional(),
});

export type BudgetFormSchema = z.infer<typeof schema>;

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
  const { customers, products, addBudget, updateBudget } = useData();
  const [isManualClient, setIsManualClient] = React.useState(false);

  const form = useForm<BudgetFormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_name: budget?.customer_name || "",
      customer_phone: budget?.customer_phone || "",
      customer_address: budget?.customer_address || "",
      observations: budget?.observations || "",
    },
  });

  const {
    items,
    addItem,
    updateItem,
    removeItem,
    resetItems,
    setItems,
    total,
  } = useBudgetItems();

  useEffect(() => {
    if (budget?.items) {
      const draftItems: DraftBudgetItem[] = budget.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        subtotal: item.quantity * item.unit_price,
      }));
      setItems(draftItems);
    }
  }, [budget, setItems]);

  const handleFormChange = () => {
    setFormDirty?.(true);
  };

  const onSubmit = async (values: BudgetFormSchema) => {
    // Using the dates atuais for the fields removed
    const currentDate = new Date();

    if (budget?.id) {
      // Update existing budget
      const success = await updateBudget(
        budget.id,
        {
          ...values,
          order_date: currentDate,
          validity_date: currentDate,
          total
        },
        items.map(item => ({
          ...item,
          id: '', // Placeholder, will be replaced
          budget_id: budget.id,
          created_at: new Date().toISOString()
        })) as BudgetItem[]
      );

      if (success) {
        resetItems([]);
        setFormDirty?.(false);
        onSubmitSuccess();
      }
    } else {
      // Create new budget
      const success = await addBudget(
        {
          customer_name: values.customer_name,
          customer_phone: values.customer_phone,
          customer_address: values.customer_address,
          order_date: currentDate,
          validity_date: currentDate,
          observations: values.observations
        },
        items,
        total
      );

      if (success) {
        form.reset();
        resetItems([]);
        setFormDirty?.(false);
        onSubmitSuccess();
      }
    }
  };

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


import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import CustomerSection from "../orders/CustomerSection";
import BudgetItemSelector from "./BudgetItemSelector";
import BudgetItemsList from "./BudgetItemsList ";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useData } from "@/context/DataContext";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";

import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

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

interface ActionButtonsProps {
  isSubmitting: boolean;
  isEditing: boolean;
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
    // Usando as datas atuais para os campos removidos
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
        // Cast to BudgetItem[] since we know these aren't actually being used as-is by the updateBudget function
        // The function will construct proper BudgetItems internally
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

  // Component to render action buttons separately
  const ActionButtons: React.FC<ActionButtonsProps> = ({ isSubmitting, isEditing }) => {
    return (
      <div className="flex flex-wrap justify-between items-center gap-2 w-full">
        <Button 
          type="submit" 
          form="budget-form"
          disabled={isSubmitting}
        >
          {isEditing ? "Atualizar Orçamento" : "Salvar Orçamento"}
        </Button>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => window.print()} size="sm">
            Exportar PDF
          </Button>
          <Button
            type="button"
            variant="default"
            onClick={() => alert("Transformar em Pedido")}
            size="sm"
          >
            Transformar em Pedido
          </Button>
        </div>
      </div>
    );
  };

  // Attach the ActionButtons component to the main component
  BudgetForm.ActionButtons = ActionButtons;

  return (
    <Form {...form}>
      <form id="budget-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <CustomerSection
          form={form}
          customers={customers}
          onManualChange={setIsManualClient}
          onFormChange={handleFormChange}
        />

        <div>
          <label className="block text-sm font-medium mb-1">Observações</label>
          <Textarea
            {...form.register("observations", {
              onChange: handleFormChange
            })}
            className="w-full"
            rows={2}
          />
        </div>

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
          <ActionButtons isSubmitting={isProcessingAction} isEditing={!!budget?.id} />
        )}
      </form>
    </Form>
  );
};

export default BudgetForm;


import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import CustomerSection from "../orders/CustomerSection";
import BudgetItemSelector from "./BudgetItemSelector";
import BudgetItemsList from "./BudgetItemsList ";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";

import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

export const schema = z.object({
  customer_name: z.string().min(1, "Nome obrigatório"),
  customer_phone: z.string().min(1, "Telefone obrigatório"),
  customer_address: z.string().min(1, "Endereço obrigatório"),
  order_date: z.coerce.date(),
  validity_date: z.coerce.date(),
  observations: z.string().optional(),
});

export type BudgetFormSchema = z.infer<typeof schema>;

interface BudgetFormProps {
  budget?: Budget;
  onSubmitSuccess: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
}

const BudgetForm: React.FC<BudgetFormProps> = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction = false,
}) => {
  const { customers, products, addBudget, updateBudget } = useData();
  const [isManualClient, setIsManualClient] = React.useState(false);

  const form = useForm<BudgetFormSchema>({
    resolver: zodResolver(schema),
    defaultValues: {
      customer_name: budget?.customer_name || "",
      customer_phone: budget?.customer_phone || "",
      customer_address: budget?.customer_address || "",
      order_date: budget?.order_date ? new Date(budget.order_date) : new Date(),
      validity_date: budget?.validity_date ? new Date(budget.validity_date) : new Date(),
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
    if (budget?.id) {
      // Update existing budget
      const success = await updateBudget(
        budget.id,
        {
          ...values,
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
          order_date: values.order_date,
          validity_date: values.validity_date,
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <CustomerSection
          form={form}
          customers={customers}
          onManualChange={setIsManualClient}
          onFormChange={handleFormChange}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Data do Orçamento</label>
            <input
              type="date"
              {...form.register("order_date", {
                setValueAs: (val) => new Date(val),
                onChange: handleFormChange
              })}
              className="w-full border p-2 rounded"
              defaultValue={new Date().toISOString().split("T")[0]}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Validade</label>
            <input
              type="date"
              {...form.register("validity_date", {
                setValueAs: (val) => new Date(val),
                onChange: handleFormChange
              })}
              className="w-full border p-2 rounded"
              defaultValue={new Date().toISOString().split("T")[0]}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Observações</label>
          <textarea
            {...form.register("observations", {
              onChange: handleFormChange
            })}
            className="w-full border p-2 rounded"
            rows={3}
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

        <div className="flex justify-between items-center mt-4">
          <Button 
            type="submit" 
            disabled={isProcessingAction}
          >
            {budget?.id ? "Atualizar Orçamento" : "Salvar Orçamento"}
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => window.print()}>
              Exportar PDF
            </Button>
            <Button
              type="button"
              variant="default"
              onClick={() => alert("Transformar em Pedido")}
            >
              Transformar em Pedido
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default BudgetForm;

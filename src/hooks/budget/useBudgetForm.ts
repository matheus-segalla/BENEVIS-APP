
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner"; 
import { useData } from "@/context/DataContext";
import { useBudgetItems } from "./useBudgetItems";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

// Schema updated to remove observations field
export const budgetSchema = z.object({
  customer_name: z.string().min(1, "Nome obrigatório"),
  customer_phone: z.string().min(1, "Telefone obrigatório"),
  customer_address: z.string().min(1, "Endereço obrigatório"),
});

export type BudgetFormSchema = z.infer<typeof budgetSchema>;

interface UseBudgetFormProps {
  budget?: Budget;
  onSubmitSuccess: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isManualClient?: boolean;
  setIsManualClient?: (isManual: boolean) => void;
}

export const useBudgetForm = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
  isManualClient: externalIsManualClient,
  setIsManualClient: externalSetIsManualClient,
}: UseBudgetFormProps) => {
  const { addBudget, updateBudget } = useData();
  const [internalIsManualClient, setInternalIsManualClient] = useState(externalIsManualClient || false);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [observations, setObservations] = useState(budget?.observations || '');

  // Use either external or internal state management for isManualClient
  const isManualClient = externalIsManualClient !== undefined ? externalIsManualClient : internalIsManualClient;
  const setIsManualClient = (value: boolean) => {
    if (externalSetIsManualClient) {
      externalSetIsManualClient(value);
    } else {
      setInternalIsManualClient(value);
    }
  };

  // Initialize the form with react-hook-form
  const form = useForm<BudgetFormSchema>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      customer_name: budget?.customer_name || "",
      customer_phone: budget?.customer_phone || "",
      customer_address: budget?.customer_address || "",
    },
  });

  // Use the budget items management hook
  const {
    items,
    addItem,
    updateItem,
    removeItem,
    resetItems,
    setItems,
    total,
  } = useBudgetItems();

  // Handle form changes (to track if the form is dirty)
  const handleFormChange = () => {
    setFormDirty?.(true);
  };

  // Update observations state
  const handleObservationsChange = (value: string) => {
    setObservations(value);
    handleFormChange();
  };

  // Submit handler
  const onSubmit = async (values: BudgetFormSchema) => {
    if (items.length === 0) {
      console.error("No items added to budget");
      toast.error("Por favor, adicione pelo menos um item ao orçamento.");
      return;
    }

    console.log("Form submitted with values:", values);
    console.log("Items:", items);
    console.log("Total:", total);
    console.log("Observations:", observations);

    setIsProcessingAction(true);
    try {
      // Using the current date for the fields
      const currentDate = new Date();

      if (budget?.id) {
        // Update existing budget
        console.log("Updating existing budget:", budget.id);
        const success = await updateBudget(
          budget.id,
          {
            ...values,
            order_date: currentDate,
            validity_date: currentDate,
            observations: observations, // Use the observations state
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
          console.log("Budget updated successfully");
        } else {
          console.error("Failed to update budget");
        }
      } else {
        // Create new budget
        console.log("Creating new budget");
        const success = await addBudget(
          {
            customer_name: values.customer_name,
            customer_phone: values.customer_phone,
            customer_address: values.customer_address,
            order_date: currentDate,
            validity_date: currentDate,
            observations: observations // Use the observations state
          },
          items,
          total
        );

        if (success) {
          form.reset();
          resetItems([]);
          setFormDirty?.(false);
          onSubmitSuccess();
          console.log("Budget created successfully");
        } else {
          console.error("Failed to create budget");
        }
      }
    } catch (error) {
      console.error("Error in submit handler:", error);
    } finally {
      setIsProcessingAction(false);
    }
  };

  // Initialize items from budget if available
  useEffect(() => {
    if (budget?.items) {
      const initialItems = budget.items.map(item => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: Number(item.quantity) * Number(item.unit_price),
        observation: item.observation
      }));
      setItems(initialItems);
    }
  }, [budget, setItems]);

  return {
    form,
    items,
    addItem,
    updateItem,
    removeItem,
    total,
    setItems,
    isManualClient,
    setIsManualClient,
    handleFormChange,
    onSubmit,
    isProcessingAction,
    observations,
    setObservations: handleObservationsChange,
  };
};

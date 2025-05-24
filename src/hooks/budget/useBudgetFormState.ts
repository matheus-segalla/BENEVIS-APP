
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { budgetSchema, BudgetFormSchema } from "./budgetFormSchema";
import type { Budget } from "@/types/budget";

interface UseBudgetFormStateProps {
  budget?: Budget;
  setFormDirty?: (dirty: boolean) => void;
  isManualClient?: boolean;
  setIsManualClient?: (isManual: boolean) => void;
}

export const useBudgetFormState = ({
  budget,
  setFormDirty,
  isManualClient: externalIsManualClient,
  setIsManualClient: externalSetIsManualClient,
}: UseBudgetFormStateProps) => {
  const [internalIsManualClient, setInternalIsManualClient] = useState(externalIsManualClient || false);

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
      observations: budget?.observations || "",
      seller: budget?.seller || null,
    },
  });

  // Reset form when budget changes
  useEffect(() => {
    if (budget) {
      console.log("Resetting form with budget data:", budget);
      form.reset({
        customer_name: budget.customer_name || "",
        customer_phone: budget.customer_phone || "",
        customer_address: budget.customer_address || "",
        observations: budget.observations || "",
        seller: budget.seller || null,
      });
    }
  }, [budget, form]);

  // Handle form changes (to track if the form is dirty)
  const handleFormChange = () => {
    setFormDirty?.(true);
  };

  return {
    form,
    isManualClient,
    setIsManualClient,
    handleFormChange,
  };
};

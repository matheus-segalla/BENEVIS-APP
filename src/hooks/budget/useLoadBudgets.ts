
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Budget } from "@/types/budget";

export const useLoadBudgets = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);

  const loadBudgets = async (): Promise<void | Budget[]> => {
    const { data, error } = await supabase
      .from("budgets")
      .select(`
        id,
        customer_name,
        customer_phone,
        customer_address,
        order_date,
        validity_date,
        observations,
        total,
        created_at,
        items:budget_items(*)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao carregar orçamentos:", error);
      toast.error("Erro ao carregar orçamentos");
      return;
    }

    const parsedBudgets: Budget[] = (data || []).map((budget: any) => {
      return {
        id: budget.id,
        customer_name: budget.customer_name,
        customer_phone: budget.customer_phone,
        customer_address: budget.customer_address,
        order_date: new Date(budget.order_date),
        validity_date: new Date(budget.validity_date),
        observations: budget.observations,
        total: budget.total,
        created_at: budget.created_at,
        items: budget.items ?? [],
      };
    });

    setBudgets(parsedBudgets);
    return parsedBudgets;
  };

  return { budgets, setBudgets, loadBudgets };
};

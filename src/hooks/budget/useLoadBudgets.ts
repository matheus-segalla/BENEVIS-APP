import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import type { Budget, BudgetItem } from "@/types/budget";

export const useLoadBudgets = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);

  const loadBudgets = async (): Promise<void> => {
    try {
      // Carrega apenas orçamentos em aberto junto com seus itens (evita N+1 queries)
      const { data, error } = await fetchAllPages((from, to) =>
        supabase
          .from("budgets")
          .select(`
            id,
            customer_name,
            customer_phone,
            customer_address,
            order_date,
            validity_date,
            observations,
            seller,
            total,
            status,
            converted_order_id,
            created_at,
            items:budget_items(
              id,
              budget_id,
              product_id,
              quantity,
              unit_price,
              observation,
              created_at
            )
          `)
          .eq("status", "aberto")
          .order("created_at", { ascending: false })
          .range(from, to)
      );

      if (error) {
        console.error("Erro ao carregar orçamentos:", error);
        toast.error("Erro ao carregar orçamentos");
        return;
      }

      const parsedBudgets: Budget[] = (data || []).map((budget) => {
        const formattedItems: BudgetItem[] = (budget.items || []).map((item) => ({
          id: item.id,
          budget_id: item.budget_id || budget.id,
          product_id: item.product_id,
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
          created_at: item.created_at || new Date().toISOString(),
          observation: item.observation ?? undefined,
        }));

        return {
          id: budget.id,
          customer_name: budget.customer_name,
          customer_phone: budget.customer_phone,
          customer_address: budget.customer_address,
          order_date: new Date(budget.order_date),
          validity_date: new Date(budget.validity_date),
          observations: budget.observations ?? undefined,
          seller: budget.seller,
          total: Number(budget.total),
          status: budget.status === "convertido" ? "convertido" : "aberto",
          converted_order_id: budget.converted_order_id,
          created_at: budget.created_at || new Date().toISOString(),
          items: formattedItems,
        };
      });

      setBudgets(parsedBudgets);
    } catch (error) {
      console.error("Erro inesperado ao carregar orçamentos:", error);
      toast.error("Erro ao carregar orçamentos");
    }
  };

  return { budgets, setBudgets, loadBudgets };
};

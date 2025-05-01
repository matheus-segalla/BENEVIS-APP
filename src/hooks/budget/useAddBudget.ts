
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

export const useAddBudget = (loadBudgets: () => Promise<void>) => {
  const [isAdding, setIsAdding] = useState(false);

  const addBudget = async (
    budgetData: {
      customer_name: string;
      customer_phone: string;
      customer_address: string;
      order_date: Date;
      validity_date: Date;
      observations?: string;
    },
    items: DraftBudgetItem[],
    total: number
  ): Promise<Budget | null> => {
    setIsAdding(true);
    console.log("Adding budget with data:", budgetData);
    console.log("Items:", items);
    console.log("Total:", total);

    try {
      // Format dates for Supabase
      const formattedOrderDate = budgetData.order_date.toISOString();
      const formattedValidityDate = budgetData.validity_date.toISOString();
      
      console.log("Formatted dates:", { formattedOrderDate, formattedValidityDate });
      
      // Insert budget
      const { data: budget, error: budgetError } = await supabase
        .from("budgets")
        .insert({
          customer_name: budgetData.customer_name,
          customer_phone: budgetData.customer_phone,
          customer_address: budgetData.customer_address,
          order_date: formattedOrderDate,
          validity_date: formattedValidityDate,
          observations: budgetData.observations,
          total,
        })
        .select("*")
        .single();

      if (budgetError) {
        console.error("Erro ao adicionar orçamento:", budgetError);
        toast.error("Erro ao adicionar orçamento");
        return null;
      }

      if (!budget) {
        console.error("Erro ao adicionar orçamento: nenhum dado retornado");
        toast.error("Erro ao adicionar orçamento: nenhum dado retornado");
        return null;
      }

      console.log("Budget created successfully:", budget);

      // Insert budget items
      if (items.length > 0) {
        const budgetItems = items.map(item => ({
          budget_id: budget.id,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
        }));

        console.log("Adding budget items:", budgetItems);
        
        const { error: itemsError } = await supabase
          .from("budget_items")
          .insert(budgetItems);

        if (itemsError) {
          console.error("Erro ao adicionar itens do orçamento:", itemsError);
          toast.error("Erro ao adicionar itens do orçamento");
        }
      }

      toast.success("Orçamento adicionado com sucesso!");
      await loadBudgets();
      
      // Convert data types to match Budget interface
      const resultBudget: Budget = {
        id: budget.id,
        customer_name: budget.customer_name,
        customer_phone: budget.customer_phone,
        customer_address: budget.customer_address,
        order_date: new Date(budget.order_date),
        validity_date: new Date(budget.validity_date),
        observations: budget.observations,
        total: budget.total,
        created_at: budget.created_at,
        items: []
      };
      
      return resultBudget;
    } catch (error) {
      console.error("Erro inesperado ao adicionar orçamento:", error);
      toast.error("Erro inesperado ao adicionar orçamento");
      return null;
    } finally {
      setIsAdding(false);
    }
  };

  return { addBudget, isAdding };
};

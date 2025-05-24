
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { BudgetData, DraftBudgetItem, Budget } from "@/types/budget";

export const useAddBudget = (loadBudgets: () => Promise<void>) => {
  const addBudget = async (
    budgetData: BudgetData,
    items: DraftBudgetItem[],
    total: number
  ): Promise<Budget | null> => {
    try {
      console.log("Criando novo orçamento com dados:", budgetData);
      console.log("Itens:", items);
      
      // Format dates if they are Date objects
      const formattedOrderDate = budgetData.order_date instanceof Date 
        ? budgetData.order_date.toISOString() 
        : budgetData.order_date;
      
      const formattedValidityDate = budgetData.validity_date instanceof Date 
        ? budgetData.validity_date.toISOString() 
        : budgetData.validity_date;
      
      // Insert the budget
      const { data: budget, error } = await supabase
        .from("budgets")
        .insert({
          customer_name: budgetData.customer_name,
          customer_phone: budgetData.customer_phone,
          customer_address: budgetData.customer_address,
          observations: budgetData.observations,
          seller: budgetData.seller,
          order_date: formattedOrderDate,
          validity_date: formattedValidityDate,
          total: total,
        })
        .select()
        .single();

      if (error) {
        console.error("Erro ao criar orçamento:", error);
        toast.error("Erro ao criar orçamento");
        return null;
      }

      console.log("Orçamento criado com ID:", budget.id);

      // Insert items only if there are any
      if (items.length > 0) {
        const budgetItems = items.map(item => ({
          budget_id: budget.id,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          observation: item.observation
        }));
        
        console.log("Inserindo itens de orçamento:", budgetItems);

        const { error: itemsError } = await supabase
          .from("budget_items")
          .insert(budgetItems);

        if (itemsError) {
          console.error("Erro ao inserir itens no orçamento:", itemsError);
          toast.error("Erro ao inserir itens no orçamento");
          // Even if items fail, we still return the budget
        }
      }

      toast.success("Orçamento criado com sucesso!");
      await loadBudgets();
      
      // Return the full budget object
      return {
        id: budget.id,
        customer_name: budgetData.customer_name,
        customer_phone: budgetData.customer_phone,
        customer_address: budgetData.customer_address,
        observations: budgetData.observations || "",
        seller: budgetData.seller,
        order_date: new Date(formattedOrderDate),
        validity_date: new Date(formattedValidityDate),
        total: total,
        created_at: budget.created_at,
        items: []  // Items will be loaded by loadBudgets
      };
    } catch (error) {
      console.error("Erro inesperado ao criar orçamento:", error);
      toast.error("Erro inesperado ao criar orçamento");
      return null;
    }
  };

  return { addBudget };
};

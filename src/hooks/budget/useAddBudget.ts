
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
      
      const budgetItems = items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        observation: item.observation ?? null,
      }));

      const { data: budgetId, error } = await supabase.rpc("create_budget_with_items", {
        p_customer_name: budgetData.customer_name,
        p_customer_phone: budgetData.customer_phone,
        p_customer_address: budgetData.customer_address,
        p_order_date: formattedOrderDate,
        p_validity_date: formattedValidityDate,
        p_observations: budgetData.observations ?? null,
        p_seller: budgetData.seller ?? null,
        p_total: total,
        p_items: budgetItems,
      });

      if (error || !budgetId) {
        console.error("Erro ao criar orçamento:", error);
        toast.error("Erro ao criar orçamento", {
          description: error?.message,
        });
        return null;
      }

      toast.success("Orçamento criado com sucesso!");
      await loadBudgets();
      
      // Return the full budget object
      return {
        id: budgetId,
        customer_name: budgetData.customer_name,
        customer_phone: budgetData.customer_phone,
        customer_address: budgetData.customer_address,
        observations: budgetData.observations || "",
        seller: budgetData.seller,
        order_date: new Date(formattedOrderDate),
        validity_date: new Date(formattedValidityDate),
        total: total,
        created_at: new Date().toISOString(),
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

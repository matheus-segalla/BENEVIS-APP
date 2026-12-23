
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Budget, BudgetItem, BudgetData } from "@/types/budget";

export const useUpdateBudget = (loadBudgets: () => Promise<Budget[] | void>) => {
  const updateBudget = async (
    budgetId: string,
    budgetData: BudgetData & { total: number },
    items: BudgetItem[]
  ): Promise<boolean> => {
    try {
      console.log("Atualizando orçamento:", budgetId, budgetData);
      console.log("Itens:", items);

      const formattedOrderDate =
        budgetData.order_date instanceof Date
          ? budgetData.order_date.toISOString()
          : budgetData.order_date;

      const formattedValidityDate =
        budgetData.validity_date instanceof Date
          ? budgetData.validity_date.toISOString()
          : budgetData.validity_date;

      const formattedItems = items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price,
        observation: item.observation ?? null,
      }));

      const { error } = await supabase.rpc("update_budget_with_items", {
        p_budget_id: budgetId,
        p_customer_name: budgetData.customer_name,
        p_customer_phone: budgetData.customer_phone,
        p_customer_address: budgetData.customer_address,
        p_order_date: formattedOrderDate,
        p_validity_date: formattedValidityDate,
        p_observations: budgetData.observations ?? null,
        p_seller: budgetData.seller ?? null,
        p_total: budgetData.total,
        p_items: formattedItems,
      });

      if (error) {
        console.error("Erro ao atualizar orçamento:", error);
        toast.error("Erro ao atualizar orçamento", {
          description: error.message,
        });
        return false;
      }

      toast.success("Orçamento atualizado com sucesso");
      await loadBudgets();
      return true;
    } catch (error) {
      console.error("Erro inesperado ao atualizar orçamento:", error);
      toast.error("Erro inesperado ao atualizar orçamento");
      return false;
    }
  };

  return { updateBudget };
};

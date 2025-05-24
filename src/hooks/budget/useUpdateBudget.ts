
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

      // Primeiro, atualize o orçamento
      const { error } = await supabase
        .from("budgets")
        .update({
          customer_name: budgetData.customer_name,
          customer_phone: budgetData.customer_phone,
          customer_address: budgetData.customer_address,
          observations: budgetData.observations,
          seller: budgetData.seller,
          order_date: budgetData.order_date instanceof Date 
            ? budgetData.order_date.toISOString() 
            : budgetData.order_date,
          validity_date: budgetData.validity_date instanceof Date 
            ? budgetData.validity_date.toISOString() 
            : budgetData.validity_date,
          total: budgetData.total,
        })
        .eq("id", budgetId);

      if (error) {
        console.error("Erro ao atualizar orçamento:", error);
        toast.error("Erro ao atualizar orçamento");
        return false;
      }

      // Remova todos os itens existentes
      const { error: deleteError } = await supabase
        .from("budget_items")
        .delete()
        .eq("budget_id", budgetId);

      if (deleteError) {
        console.error("Erro ao remover itens antigos:", deleteError);
        toast.error("Erro ao atualizar itens do orçamento");
        return false;
      }

      // Adicione os novos itens
      if (items.length > 0) {
        const formattedItems = items.map(item => ({
          budget_id: budgetId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          observation: item.observation, // Garantindo que a observação seja incluída
        }));

        console.log("Inserindo novos itens com observações:", formattedItems);

        const { error: insertError } = await supabase
          .from("budget_items")
          .insert(formattedItems);

        if (insertError) {
          console.error("Erro ao inserir novos itens:", insertError);
          toast.error("Erro ao adicionar itens ao orçamento");
          return false;
        }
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

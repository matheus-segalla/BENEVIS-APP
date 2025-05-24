
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { budgetSchema } from "@/hooks/budget/useBudgetForm";
import { z } from "zod";
import type { DraftBudgetItem } from "@/types/budget";

type BudgetData = z.infer<typeof budgetSchema>;

export const useBudgetSubmit = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const saveBudget = async (
    data: BudgetData,
    items: DraftBudgetItem[]
  ): Promise<string | null> => {
    setIsSubmitting(true);
    console.log("Saving budget with data:", data);
    console.log("Budget items:", items);

    try {
      const total = items.reduce(
        (acc, item) => acc + item.unit_price * item.quantity,
        0
      );

      // Using the current date for order_date and validity_date
      const currentDate = new Date().toISOString();

      console.log("Inserting budget with total:", total);
      
      const { data: budget, error } = await supabase
        .from("budgets")
        .insert({
          customer_name: data.customer_name,
          customer_phone: data.customer_phone,
          customer_address: data.customer_address,
          observations: data.observations,
          seller: data.seller,
          order_date: currentDate,
          validity_date: currentDate,
          total,
        })
        .select("id")
        .single();

      if (error) {
        console.error("Error inserting budget:", error);
        throw error;
      }

      const budgetId = budget.id;
      console.log("Budget created successfully with id:", budgetId);

      // Only proceed with items if there are any
      if (items.length > 0) {
        const formattedItems = items.map((item) => ({
          budget_id: budgetId,
          product_id: item.product_id,
          quantity: item.quantity,
          unit_price: item.unit_price,
          observation: item.observation, // Garantindo que a observação seja incluída
          created_at: new Date().toISOString(),
        }));

        console.log("Inserting budget items:", formattedItems);
        
        const { error: itemsError } = await supabase
          .from("budget_items")
          .insert(formattedItems);

        if (itemsError) {
          console.error("Error inserting budget items:", itemsError);
          throw itemsError;
        }
      }

      toast.success("Orçamento salvo com sucesso!");
      return budgetId;
    } catch (err) {
      console.error("Erro ao salvar orçamento:", err);
      toast.error("Erro ao salvar orçamento.");
      return null;
    } finally {
      setIsSubmitting(false);
    }
  };

  return { isSubmitting, saveBudget };
};

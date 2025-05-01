import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { BudgetData, BudgetItem } from "@/types/budget";

export const useBudgetSubmit = () => {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const saveBudget = async (
        data: BudgetData,
        items: BudgetItem[]
    ): Promise<string | null> => {
        setIsSubmitting(true);

        try {
            const { data: budget, error } = await supabase
                .from("budgets")
                .insert({
                    ...data,
                    order_date: data.order_date.toISOString(),       // converte Date -> string
                    validity_date: data.validity_date.toISOString(), // idem
                    total: items.reduce(
                        (acc, item) => acc + Number(item.unit_price) * Number(item.quantity),
                        0
                    ),
                })
                .select("id")
                .single();

            if (error) throw error;

            const budgetId = budget.id;

            const formattedItems = items.map((item) => ({
                budget_id: budgetId,
                product_id: item.product_id,
                quantity: item.quantity,
                unit_price: item.unit_price,
            }));

            const { error: itemsError } = await supabase
                .from("budget_items")
                .insert(formattedItems);

            if (itemsError) throw itemsError;

            toast.success("Orçamento salvo com sucesso!");
            return budgetId;
        } catch (err) {
            console.error(err);
            toast.error("Erro ao salvar orçamento.");
            return null;
        } finally {
            setIsSubmitting(false);
        }
    };

    return { isSubmitting, saveBudget };
};

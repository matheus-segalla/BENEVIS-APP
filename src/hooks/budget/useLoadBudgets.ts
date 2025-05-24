
import { useState } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Budget, BudgetItem } from "@/types/budget";

export const useLoadBudgets = () => {
  const [budgets, setBudgets] = useState<Budget[]>([]);

  const loadBudgets = async (): Promise<void> => {
    try {
      // Primeiro, verificamos se a coluna observation existe na tabela budget_items
      const { data: columnInfo, error: columnCheckError } = await supabase
        .from('budget_items')
        .select('observation')
        .limit(0);
      
      // Se houver um erro, a coluna provavelmente não existe
      const hasObservationColumn = !columnCheckError;
      
      // Carrega os orçamentos - incluindo o campo seller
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
          seller,
          total,
          created_at
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Erro ao carregar orçamentos:", error);
        toast.error("Erro ao carregar orçamentos");
        return;
      }

      // Carrega os itens para cada orçamento
      const parsedBudgets: Budget[] = [];

      for (const budget of data || []) {
        // Determina os campos a serem selecionados com base na existência da coluna de observação
        let query = supabase
          .from("budget_items")
          .select("id, product_id, quantity, unit_price");
        
        // Inclui observation na query somente se a coluna existir
        if (hasObservationColumn) {
          query = supabase
            .from("budget_items")
            .select("id, product_id, quantity, unit_price, observation");
        }
        
        // Executa a query
        const { data: items, error: itemsError } = await query.eq("budget_id", budget.id);

        if (itemsError) {
          console.error(`Erro ao carregar itens do orçamento ${budget.id}:`, itemsError);
          continue;
        }

        // Formata os itens com base na presença ou não da coluna observation
        const formattedItems: BudgetItem[] = (items || []).map(item => {
          const baseItem: BudgetItem = {
            id: item.id,
            budget_id: budget.id,
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            created_at: new Date().toISOString(),
          };

          // Adiciona a observação apenas se ela existir no item, garantindo que seja uma string
          if (hasObservationColumn && item && typeof item === 'object' && 'observation' in item) {
            // Converte observation para string ou define como undefined se for null
            const observation = item.observation != null ? String(item.observation) : undefined;
            return { 
              ...baseItem, 
              observation 
            };
          }

          return baseItem;
        });

        parsedBudgets.push({
          id: budget.id,
          customer_name: budget.customer_name,
          customer_phone: budget.customer_phone,
          customer_address: budget.customer_address,
          order_date: new Date(budget.order_date),
          validity_date: new Date(budget.validity_date),
          observations: budget.observations,
          seller: budget.seller, // Incluindo o campo seller
          total: budget.total,
          created_at: budget.created_at,
          items: formattedItems,
        });
      }

      setBudgets(parsedBudgets);
    } catch (error) {
      console.error("Erro inesperado ao carregar orçamentos:", error);
      toast.error("Erro ao carregar orçamentos");
    }
  };

  return { budgets, setBudgets, loadBudgets };
};

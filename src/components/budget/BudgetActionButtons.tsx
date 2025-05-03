
import React from "react";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Budget, BudgetItem } from "@/types/budget";
import { supabase } from "@/integrations/supabase/client";
import { useCustomers } from "@/hooks/useCustomers";

interface ActionButtonsProps {
  isSubmitting: boolean;
  isEditing: boolean;
  budget?: Budget;
}

const BudgetActionButtons: React.FC<ActionButtonsProps> = ({ 
  isSubmitting, 
  isEditing, 
  budget 
}) => {
  const { addOrder, deleteBudget } = useData();
  const { addCustomer } = useCustomers();
  const navigate = useNavigate();

  const handleTransformToOrder = async () => {
    if (!budget || !budget.items || budget.items.length === 0) {
      toast.error("Não é possível transformar um orçamento vazio em pedido");
      return;
    }

    try {
      // First, check if we need to create a new customer
      let customerId = undefined;
      
      // Check if a customer with this phone already exists
      const { data: existingCustomers } = await supabase
        .from("customers")
        .select("id")
        .eq("phone", budget.customer_phone);
      
      // If customer doesn't exist, create a new one
      if (!existingCustomers || existingCustomers.length === 0) {
        const newCustomer = await addCustomer({
          name: budget.customer_name,
          phone: budget.customer_phone,
          address: budget.customer_address
        });
        
        if (newCustomer) {
          customerId = newCustomer.id;
        }
      } else {
        customerId = existingCustomers[0].id;
      }

      // Convert budget items to order items
      const orderItems = budget.items.map(item => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: Number(item.quantity) * Number(item.unit_price),
        observation: item.observation // Transfer the observation from budget item to order item
      }));

      // Create order from budget data
      const orderData = {
        customer: {
          name: budget.customer_name,
          phone: budget.customer_phone,
          address: budget.customer_address
        },
        customer_id: customerId,
        order_date: new Date(),
        total: Number(budget.total)
      };

      const newOrder = await addOrder(orderData, orderItems);
      
      if (newOrder) {
        // Deletando o orçamento após transformá-lo em pedido
        if (budget.id) {
          await deleteBudget(budget.id);
        }
        
        toast.success("Orçamento transformado em pedido com sucesso");
        navigate("/pedidos");
      } else {
        toast.error("Erro ao transformar orçamento em pedido");
      }
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    }
  };

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 px-3 rounded-md border border-gray-200"
        onClick={() => window.print()}
      >
        Exportar PDF
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 px-3 rounded-md border border-gray-200"
        onClick={handleTransformToOrder}
        disabled={!budget}
      >
        Transformar em Pedido
      </Button>
      <Button 
        type="submit" 
        form="budget-form"
        disabled={isSubmitting}
        className="h-8 px-3 rounded-md"
      >
        {isEditing ? "Atualizar Orçamento" : "Salvar Orçamento"}
      </Button>
    </div>
  );
};

export default BudgetActionButtons;

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Budget } from "@/types/budget";
import { supabase } from "@/integrations/supabase/client";
import CustomerSelectionDialog from "./customerSelection/CustomerSelectionDialog";
import type { Customer } from "@/types/models";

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
  const { addOrder, deleteBudget, addCustomer } = useData();
  const navigate = useNavigate();
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);

  const handleTransformToOrder = async () => {
    if (!budget || !budget.items || budget.items.length === 0) {
      toast.error("Não é possível transformar um orçamento vazio em pedido");
      return;
    }

    try {
      // Check if we can find a perfect match (name and phone) for the customer
      const { data: exactMatches } = await supabase
        .from("customers")
        .select("id, name, phone, address")
        .eq("phone", budget.customer_phone)
        .eq("name", budget.customer_name)
        .limit(1);

      if (exactMatches && exactMatches.length === 1) {
        // We found an exact match, proceed automatically
        await transformBudgetToOrder(exactMatches[0].id);
      } else {
        // No exact match found, open the customer selection dialog
        setIsCustomerDialogOpen(true);
      }
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    }
  };

  const handleCustomerSelected = async (selectedCustomer: Customer | null) => {
    try {
      if (!selectedCustomer) {
        // Create a new customer with budget data
        const newCustomer = await addCustomer({
          name: budget?.customer_name || "",
          phone: budget?.customer_phone || "",
          address: budget?.customer_address || ""
        });
        
        if (newCustomer) {
          await transformBudgetToOrder(newCustomer.id);
        } else {
          toast.error("Erro ao criar cliente");
        }
      } else {
        // Use selected customer
        await transformBudgetToOrder(selectedCustomer.id);
      }
    } catch (error) {
      console.error("Erro ao processar cliente para pedido:", error);
      toast.error("Erro ao criar pedido");
    }
  };

  const transformBudgetToOrder = async (customerId: string) => {
    if (!budget || !budget.items) {
      toast.error("Dados do orçamento inválidos");
      return;
    }

    try {
      // Convert budget items to order items
      const orderItems = budget.items.map(item => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: Number(item.quantity) * Number(item.unit_price),
        observation: item.observation
      }));

      // Create order data
      const orderData = {
        customer_id: customerId,
        customer: {
          name: budget.customer_name,
          phone: budget.customer_phone,
          address: budget.customer_address
        },
        order_date: new Date(),
        total: Number(budget.total),
        observation: budget.observations
      };

      const newOrder = await addOrder(orderData, orderItems);
      
      if (newOrder) {
        // Delete the budget after transforming it to an order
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
    <>
      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-3 rounded-md border border-budget-200 text-budget-700 hover:bg-budget-50"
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
          variant="budget"
        >
          {isEditing ? "Atualizar Orçamento" : "Salvar Orçamento"}
        </Button>
      </div>
      
      {/* Customer Selection Dialog */}
      {budget && (
        <CustomerSelectionDialog
          isOpen={isCustomerDialogOpen}
          onOpenChange={setIsCustomerDialogOpen}
          budgetCustomer={{
            name: budget.customer_name,
            phone: budget.customer_phone,
            address: budget.customer_address
          }}
          onCustomerSelected={handleCustomerSelected}
        />
      )}
    </>
  );
};

export default BudgetActionButtons;

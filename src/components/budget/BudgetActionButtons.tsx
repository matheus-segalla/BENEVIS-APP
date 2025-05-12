
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { Budget, BudgetItem } from "@/types/budget";
import { supabase } from "@/integrations/supabase/client";
import { useCustomers } from "@/hooks/useCustomers";
import CustomerConfirmationDialog from "@/components/shared/CustomerConfirmationDialog";
import { findCustomerConflict, createOrUpdateCustomer } from "@/utils/customerUtils";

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
  const [isProcessing, setIsProcessing] = useState(false);
  const [customerConflict, setCustomerConflict] = useState<{
    existing: { id: string; name: string; phone: string; address: string };
    new: { name: string; phone: string; address: string };
  } | null>(null);
  const [pendingBudgetConversion, setPendingBudgetConversion] = useState<Budget | null>(null);

  const handleTransformToOrder = async () => {
    if (!budget || !budget.items || budget.items.length === 0) {
      toast.error("Não é possível transformar um orçamento vazio em pedido");
      return;
    }

    try {
      setIsProcessing(true);
      
      // First, check for customer conflicts
      const conflictingCustomer = await findCustomerConflict({
        name: budget.customer_name,
        phone: budget.customer_phone,
        address: budget.customer_address,
      });
      
      if (conflictingCustomer) {
        // Store the conflict information and pending budget
        setCustomerConflict({
          existing: {
            id: conflictingCustomer.id!,
            name: conflictingCustomer.name,
            phone: conflictingCustomer.phone,
            address: conflictingCustomer.address,
          },
          new: {
            name: budget.customer_name,
            phone: budget.customer_phone,
            address: budget.customer_address,
          }
        });
        setPendingBudgetConversion(budget);
        return;
      }
      
      // No conflict, proceed with conversion
      await processBudgetToOrder(budget);
      
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCustomerConflictResolution = async (choice: "existing" | "new" | "update") => {
    if (!customerConflict || !pendingBudgetConversion) return;
    
    try {
      setIsProcessing(true);
      
      let customerId: string | null = null;
      
      if (choice === "existing") {
        // Use existing customer
        customerId = customerConflict.existing.id;
      } else if (choice === "new") {
        // Create new customer
        customerId = await createOrUpdateCustomer(customerConflict.new);
      } else if (choice === "update") {
        // Update existing customer with new information
        customerId = await createOrUpdateCustomer(
          customerConflict.new, 
          customerConflict.existing.id,
          true
        );
      }
      
      if (!customerId) {
        throw new Error("Failed to get customer ID");
      }
      
      // Now continue with the order creation using the selected customer
      const budgetWithCustomerId = {
        ...pendingBudgetConversion,
        // Update customer information based on the choice
        customer_name: choice === "existing" ? customerConflict.existing.name : customerConflict.new.name,
        customer_address: choice === "existing" ? customerConflict.existing.address : customerConflict.new.address,
      };
      
      await processBudgetToOrder(budgetWithCustomerId, customerId);
      
    } catch (error) {
      console.error("Erro ao resolver conflito de cliente:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    } finally {
      // Clear state
      setCustomerConflict(null);
      setPendingBudgetConversion(null);
      setIsProcessing(false);
    }
  };

  const processBudgetToOrder = async (budget: Budget, customerId?: string) => {
    try {
      // If customerId is not provided, check if we need to create a new customer
      let resolvedCustomerId = customerId;
      
      if (!resolvedCustomerId) {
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
            resolvedCustomerId = newCustomer.id;
          }
        } else {
          resolvedCustomerId = existingCustomers[0].id;
        }
      }

      // Convert budget items to order items
      const orderItems = budget.items.map(item => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: Number(item.quantity) * Number(item.unit_price),
        observation: item.observation
      }));

      // Create order from budget data
      const orderData = {
        customer: {
          name: budget.customer_name,
          phone: budget.customer_phone,
          address: budget.customer_address
        },
        customer_id: resolvedCustomerId,
        order_date: new Date(),
        total: Number(budget.total),
        observation: budget.observations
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
      console.error("Erro ao processar orçamento para pedido:", error);
      throw error; // Re-throw for the caller to handle
    }
  };

  const cancelConflictDialog = () => {
    setCustomerConflict(null);
    setPendingBudgetConversion(null);
  };

  return (
    <>
      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 px-3 rounded-md border border-gray-200"
          onClick={handleTransformToOrder}
          disabled={!budget || isProcessing}
        >
          Transformar em Pedido
        </Button>
        <Button 
          type="submit" 
          form="budget-form"
          disabled={isSubmitting || isProcessing}
          className="h-8 px-3 rounded-md"
        >
          {isEditing ? "Atualizar Orçamento" : "Salvar Orçamento"}
        </Button>
      </div>

      {/* Customer Confirmation Dialog */}
      {customerConflict && (
        <CustomerConfirmationDialog
          isOpen={!!customerConflict}
          onOpenChange={cancelConflictDialog}
          existingCustomer={customerConflict.existing}
          newCustomer={customerConflict.new}
          onConfirm={handleCustomerConflictResolution}
          isSubmitting={isProcessing}
        />
      )}
    </>
  );
};

export default BudgetActionButtons;

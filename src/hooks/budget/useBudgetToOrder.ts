
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import type { Budget } from "@/types/budget";
import type { Customer } from "@/types/models";

export const useBudgetToOrder = (budget: Budget | undefined, onClose: () => void) => {
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const { products, addOrder, deleteBudget, addCustomer } = useData();
  const navigate = useNavigate();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit || "un" : "un";
  };

  const handleTransformToOrder = async () => {
    if (!budget || !budget.items || budget.items.length === 0) {
      toast({
        title: "Erro",
        description: "Não é possível transformar um orçamento vazio em pedido",
        variant: "destructive"
      });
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
      toast({
        title: "Erro",
        description: "Erro ao transformar orçamento em pedido",
        variant: "destructive"
      });
    }
  };

  const handleCustomerSelected = async (selectedCustomer: Customer | null, useNewCustomer: boolean) => {
    try {
      if (useNewCustomer) {
        // Create a new customer with budget data
        const newCustomer = await addCustomer({
          name: budget?.customer_name || "",
          phone: budget?.customer_phone || "",
          address: budget?.customer_address || ""
        });
        
        if (newCustomer) {
          await transformBudgetToOrder(newCustomer.id);
        } else {
          toast({
            title: "Erro",
            description: "Erro ao criar cliente",
            variant: "destructive"
          });
        }
      } else if (selectedCustomer) {
        // Use selected customer
        await transformBudgetToOrder(selectedCustomer.id);
      } else {
        // Use the most recently created customer (in case of form submission)
        const { data: latestCustomer } = await supabase
          .from("customers")
          .select("id")
          .order("created_at", { ascending: false })
          .limit(1);
          
        if (latestCustomer && latestCustomer.length > 0) {
          await transformBudgetToOrder(latestCustomer[0].id);
        } else {
          toast({
            title: "Erro",
            description: "Erro ao obter cliente recém-criado",
            variant: "destructive"
          });
        }
      }
    } catch (error) {
      console.error("Erro ao processar cliente para pedido:", error);
      toast({
        title: "Erro",
        description: "Erro ao criar pedido",
        variant: "destructive"
      });
    }
  };

  const transformBudgetToOrder = async (customerId: string) => {
    if (!budget || !budget.items) {
      toast({
        title: "Erro",
        description: "Dados do orçamento inválidos",
        variant: "destructive"
      });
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
        
        toast({
          title: "Sucesso",
          description: "Orçamento transformado em pedido com sucesso"
        });
        navigate("/pedidos");
        onClose();
      } else {
        toast({
          title: "Erro",
          description: "Erro ao transformar orçamento em pedido",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast({
        title: "Erro",
        description: "Erro ao transformar orçamento em pedido",
        variant: "destructive"
      });
    }
  };

  return {
    isCustomerDialogOpen,
    setIsCustomerDialogOpen,
    getProductName,
    getProductUnit,
    handleTransformToOrder,
    handleCustomerSelected
  };
};

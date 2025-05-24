
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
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
      toast.error("Não é possível transformar um orçamento vazio em pedido");
      return;
    }

    // Verificar se o orçamento tem vendedor
    if (!budget.seller) {
      toast.error("Orçamento deve ter um vendedor definido para ser transformado em pedido");
      return;
    }

    console.log("Transforming budget to order with seller:", budget.seller);
    console.log("Budget customer data:", { 
      name: budget.customer_name, 
      phone: budget.customer_phone 
    });

    try {
      // Check if we can find a perfect match (name and phone) for the customer
      const { data: exactMatches, error: searchError } = await supabase
        .from("customers")
        .select("id, name, phone, address")
        .eq("phone", budget.customer_phone)
        .eq("name", budget.customer_name)
        .limit(1);

      if (searchError) {
        console.error("Error searching for customers:", searchError);
        toast.error("Erro ao buscar clientes existentes");
        return;
      }

      console.log("Customer search results:", exactMatches);

      if (exactMatches && exactMatches.length === 1) {
        // We found an exact match, proceed automatically
        console.log("Found exact customer match, proceeding with order creation");
        await transformBudgetToOrder(exactMatches[0].id);
      } else {
        // No exact match found, open the customer selection dialog
        console.log("No exact customer match found, opening selection dialog");
        setIsCustomerDialogOpen(true);
      }
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    }
  };

  const handleCustomerSelected = async (selectedCustomer: Customer | null, useNewCustomer: boolean) => {
    try {
      console.log("Customer selected:", { selectedCustomer, useNewCustomer });
      
      if (useNewCustomer) {
        // Create a new customer with budget data
        const newCustomer = await addCustomer({
          name: budget?.customer_name || "",
          phone: budget?.customer_phone || "",
          address: budget?.customer_address || ""
        });
        
        if (newCustomer) {
          console.log("New customer created:", newCustomer.id);
          await transformBudgetToOrder(newCustomer.id);
        } else {
          toast.error("Erro ao criar cliente");
        }
      } else if (selectedCustomer) {
        // Use selected customer
        console.log("Using selected customer:", selectedCustomer.id);
        await transformBudgetToOrder(selectedCustomer.id);
      } else {
        // Use the most recently created customer (in case of form submission)
        const { data: latestCustomer } = await supabase
          .from("customers")
          .select("id")
          .order("created_at", { ascending: false })
          .limit(1);
          
        if (latestCustomer && latestCustomer.length > 0) {
          console.log("Using latest customer:", latestCustomer[0].id);
          await transformBudgetToOrder(latestCustomer[0].id);
        } else {
          toast.error("Erro ao obter cliente recém-criado");
        }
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

    console.log("Creating order with seller:", budget.seller);

    try {
      // Convert budget items to order items
      const orderItems = budget.items.map(item => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: Number(item.quantity) * Number(item.unit_price),
        observation: item.observation
      }));

      // Create order data including seller from budget
      const orderData = {
        customer_id: customerId,
        customer: {
          name: budget.customer_name,
          phone: budget.customer_phone,
          address: budget.customer_address
        },
        order_date: new Date(),
        total: Number(budget.total),
        observation: budget.observations,
        seller: budget.seller // Include seller from budget
      };

      console.log("Order data being created:", orderData);

      const newOrder = await addOrder(orderData, orderItems);
      
      if (newOrder) {
        // Delete the budget after transforming it to an order
        if (budget.id) {
          await deleteBudget(budget.id);
        }
        
        toast.success("Orçamento transformado em pedido com sucesso");
        navigate("/pedidos");
        onClose();
      } else {
        toast.error("Erro ao transformar orçamento em pedido");
      }
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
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

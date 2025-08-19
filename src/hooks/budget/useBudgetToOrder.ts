
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import type { Budget } from "@/types/budget";
import type { Customer } from "@/types/models";

export const useBudgetToOrder = (budget: Budget | undefined, onClose: () => void) => {
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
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

    if (!budget.seller) {
      toast.error("Orçamento deve ter um vendedor definido para ser transformado em pedido");
      return;
    }

    if (isConverting) return;

    console.log("Transforming budget to order with seller:", budget.seller);
    console.log("Budget customer data:", {
      name: budget.customer_name,
      phone: budget.customer_phone,
    });

    const rawName = (budget.customer_name || "").trim();
    const rawPhone = (budget.customer_phone || "").trim();

    try {
      setIsConverting(true);

      // 1) Try by phone (most reliable)
      if (rawPhone) {
        const { data: byPhone, error: errPhone } = await supabase
          .from("customers")
          .select("id, name, phone, address")
          .eq("phone", rawPhone)
          .limit(1);

        if (errPhone) {
          console.error("Erro ao buscar por telefone:", errPhone);
        }

        if (byPhone && byPhone.length === 1) {
          console.log("Cliente encontrado por telefone");
          await transformBudgetToOrder(byPhone[0].id);
          return;
        }
      }

      // 2) Fallback: try by exact name
      if (rawName) {
        const { data: byName, error: errName } = await supabase
          .from("customers")
          .select("id, name, phone, address")
          .eq("name", rawName)
          .order("created_at", { ascending: false })
          .limit(1);

        if (errName) {
          console.error("Erro ao buscar por nome:", errName);
        }

        if (byName && byName.length === 1) {
          console.log("Cliente encontrado por nome");
          await transformBudgetToOrder(byName[0].id);
          return;
        }
      }

      // 3) No match: open selection/creation dialog
      console.log("Nenhum cliente correspondente encontrado. Abrindo diálogo");
      setIsCustomerDialogOpen(true);
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    } finally {
      setIsConverting(false);
    }
  };

  const handleCustomerSelected = async (selectedCustomer: Customer | null, useNewCustomer: boolean) => {
    if (isConverting) return;
    try {
      setIsConverting(true);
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
          setIsCustomerDialogOpen(false);
          await transformBudgetToOrder(newCustomer.id);
        } else {
          toast.error("Erro ao criar cliente");
        }
      } else if (selectedCustomer) {
        // Use selected customer
        console.log("Using selected customer:", selectedCustomer.id);
        setIsCustomerDialogOpen(false);
        await transformBudgetToOrder(selectedCustomer.id);
      } else {
        // Defensive fallback (shouldn't happen due to disabled button)
        toast.error("Selecione um cliente ou escolha criar um novo");
      }
    } catch (error) {
      console.error("Erro ao processar cliente para pedido:", error);
      toast.error("Erro ao criar pedido");
    } finally {
      setIsConverting(false);
    }
  };

  const transformBudgetToOrder = async (customerId: string) => {
    if (!budget || !budget.items) {
      toast.error("Dados do orçamento inválidos");
      return;
    }

    if (isConverting) return;

    console.log("Creating order with seller:", budget.seller);

    try {
      setIsConverting(true);

      // Convert budget items to order items with validation
      const orderItems = budget.items.map((item) => ({
        product_id: item.product_id,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
        subtotal: Number(item.quantity) * Number(item.unit_price),
        observation: item.observation,
      }));

      const invalidItem = orderItems.find(
        (i) => !i.product_id || isNaN(i.quantity) || isNaN(i.unit_price)
      );
      if (invalidItem) {
        toast.error("Itens do orçamento inválidos");
        return;
      }

      // Create order data including seller from budget
      const orderData = {
        customer_id: customerId,
        customer: {
          name: budget.customer_name,
          phone: budget.customer_phone,
          address: budget.customer_address,
        },
        order_date: new Date(),
        total: Number(budget.total),
        observation: budget.observations,
        seller: budget.seller, // Include seller from budget
      };

      console.log("Order data being created:", orderData);

      const newOrder = await addOrder(orderData, orderItems);

      if (newOrder) {
        // Delete the budget after transforming it to an order
        if (budget.id) {
          await deleteBudget(budget.id);
        }

        toast.success("Orçamento transformado em pedido com sucesso");
        setIsCustomerDialogOpen(false);
        navigate("/pedidos");
        onClose();
      } else {
        toast.error("Erro ao transformar orçamento em pedido");
      }
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    } finally {
      setIsConverting(false);
    }
  };

  return {
    isCustomerDialogOpen,
    setIsCustomerDialogOpen,
    isConverting,
    getProductName,
    getProductUnit,
    handleTransformToOrder,
    handleCustomerSelected,
  };
};

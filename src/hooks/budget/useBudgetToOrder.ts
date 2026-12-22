
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";
import type { Budget } from "@/types/budget";
import type { Customer } from "@/types/models";
import { calculateItemSubtotal, roundCurrency } from "@/lib/money";

export const useBudgetToOrder = (budget: Budget | undefined, onClose: () => void) => {
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const { products, addCustomer, loadOrders, loadBudgets } = useData();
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
    if (!budget || !budget.id || !budget.items) {
      toast.error("Dados do orçamento inválidos");
      return;
    }

    const invalidItem = budget.items.find(
      (i) => !i.product_id || isNaN(Number(i.quantity)) || isNaN(Number(i.unit_price))
    );
    if (invalidItem) {
      toast.error("Itens do orçamento inválidos");
      return;
    }

    try {
      const { data: orderId, error } = await supabase.rpc("convert_budget_to_order", {
        p_budget_id: budget.id,
        p_customer_id: customerId,
      });

      if (error || !orderId) {
        console.error("Erro ao converter orçamento em pedido:", error);
        toast.error("Erro ao transformar orçamento em pedido", {
          description: error?.message,
        });
        return;
      }

      await Promise.all([loadOrders(true), loadBudgets(true)]);

      toast.success("Orçamento convertido em pedido com sucesso");
      setIsCustomerDialogOpen(false);
      navigate("/pedidos");
      onClose();
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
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

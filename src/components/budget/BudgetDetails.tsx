
import React, { useRef } from "react";
import { useData } from "@/context/DataContext";
import type { Budget } from "@/types/budget";
import BudgetCompanyHeader from "./BudgetCompanyHeader";
import BudgetCustomerInfo from "./BudgetCustomerInfo";
import BudgetItemsTable from "./BudgetItemsTable";
import BudgetFooter from "./BudgetFooter";
import { useBudgetPrint } from "./useBudgetPrint";
import BudgetPrintActions from "./BudgetPrintActions";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import CustomerSelectionDialog from "./customerSelection/CustomerSelectionDialog";
import type { Customer } from "@/types/models";

interface BudgetDetailsProps {
  budget: Budget;
  onClose: () => void;
  onPrint?: () => void;
  onDownloadPDF?: () => void;
  onTransformToOrder?: Budget;
}

const BudgetDetails: React.FC<BudgetDetailsProps> = ({ 
  budget, 
  onClose,
  onPrint: externalPrint,
  onDownloadPDF: externalDownloadPDF,
  onTransformToOrder
}) => {
  const { products, addOrder, deleteBudget } = useData();
  const { printRef, handlePrint, handleDownloadPDF, formatDate } = useBudgetPrint();
  const navigate = useNavigate();
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const { addCustomer } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit || "un" : "un";
  };

  const formattedDate = formatDate(budget.order_date);
  const formattedValidityDate = formatDate(budget.validity_date);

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
          toast.error("Erro ao criar cliente");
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
        onClose();
      } else {
        toast.error("Erro ao transformar orçamento em pedido");
      }
    } catch (error) {
      console.error("Erro ao transformar orçamento em pedido:", error);
      toast.error("Erro ao transformar orçamento em pedido");
    }
  };

  return (
    <div className="space-y-6">
      {/* Conteúdo formatado para impressão */}
      <div ref={printRef} className="p-6 bg-white rounded-md shadow-sm text-black">
        {/* Cabeçalho da empresa */}
        <BudgetCompanyHeader formattedDate={formattedDate} />

        {/* Dados do cliente */}
        <BudgetCustomerInfo 
          customerName={budget.customer_name}
          customerPhone={budget.customer_phone}
          customerAddress={budget.customer_address}
        />

        {/* Lista de itens */}
        <div>
          <BudgetItemsTable 
            items={budget.items || []} 
            getProductName={getProductName}
            getProductUnit={getProductUnit}
          />
        </div>

        {/* Rodapé com total, observações e validade */}
        <BudgetFooter 
          total={Number(budget.total)}
          observations={budget.observations}
          validityDate={formattedValidityDate}
        />
      </div>
      
      {/* Botões de ação para impressão */}
      <div className="border-t pt-4">
        <BudgetPrintActions
          onDownloadPDF={externalDownloadPDF || handleDownloadPDF}
          onPrint={externalPrint || handlePrint}
          onClose={onClose}
          onTransformToOrder={onTransformToOrder ? handleTransformToOrder : undefined}
        />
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
    </div>
  );
};

export default BudgetDetails;

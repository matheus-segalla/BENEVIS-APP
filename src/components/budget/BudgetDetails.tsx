
import React from "react";
import { useData } from "@/context/DataContext";
import type { Budget } from "@/types/budget";
import BudgetActionButtons from "./BudgetActionButtons";
import BudgetCompanyHeader from "./BudgetCompanyHeader";
import BudgetCustomerInfo from "./BudgetCustomerInfo";
import BudgetItemsTable from "./BudgetItemsTable";
import BudgetFooter from "./BudgetFooter";
import BudgetPrintActions from "./BudgetPrintActions";
import PrintOptions from "../shared/PrintOptions";
import { useBudgetPrint } from "./useBudgetPrint";

interface BudgetDetailsProps {
  budget: Budget;
  onClose: () => void;
}

const BudgetDetails: React.FC<BudgetDetailsProps> = ({ budget, onClose }) => {
  const { products } = useData();
  const { printRef, handlePrint, handleDownloadPDF, formatDate } = useBudgetPrint();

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

  return (
    <div className="space-y-6">
      {/* Opções de impressão */}
      <div className="flex justify-end">
        <PrintOptions className="ml-auto" />
      </div>
      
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

      {/* Botões de ação de impressão */}
      <BudgetPrintActions 
        onDownloadPDF={handleDownloadPDF}
        onPrint={handlePrint}
        onClose={onClose}
      />
      
      {/* Botões de ação para transformar em pedido */}
      <div className="border-t pt-4">
        <BudgetActionButtons 
          isSubmitting={false} 
          isEditing={false}
          budget={budget}
        />
      </div>
    </div>
  );
};

export default BudgetDetails;

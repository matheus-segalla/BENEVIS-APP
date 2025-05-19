
import React, { forwardRef } from "react";
import BudgetCompanyHeader from "../BudgetCompanyHeader";
import BudgetCustomerInfo from "../BudgetCustomerInfo";
import BudgetItemsTable from "../BudgetItemsTable";
import BudgetFooter from "../BudgetFooter";
import type { Budget } from "@/types/budget";

interface BudgetPrintContentProps {
  budget: Budget;
  formattedDate: string;
  formattedValidityDate: string;
  getProductName: (productId: string) => string;
  getProductUnit: (productId: string) => string;
}

const BudgetPrintContent = forwardRef<HTMLDivElement, BudgetPrintContentProps>(({
  budget,
  formattedDate,
  formattedValidityDate,
  getProductName,
  getProductUnit
}, ref) => {
  return (
    <div ref={ref} className="p-2 bg-white rounded-md text-black">
      {/* Cabeçalho da empresa */}
      <BudgetCompanyHeader formattedDate={formattedDate} />

      {/* Dados do cliente */}
      <BudgetCustomerInfo 
        customerName={budget.customer_name}
        customerPhone={budget.customer_phone}
        customerAddress={budget.customer_address}
        orderDate={formattedDate}
      />

      {/* Lista de itens */}
      <div className="mt-1">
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
  );
});

BudgetPrintContent.displayName = "BudgetPrintContent";

export default BudgetPrintContent;

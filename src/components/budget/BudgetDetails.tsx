
import React from "react";
import { format } from "date-fns";
import type { Budget } from "@/types/budget";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import BudgetCompanyHeader from "./BudgetCompanyHeader";
import BudgetCustomerInfo from "./BudgetCustomerInfo";
import BudgetItemsTable from "./BudgetItemsTable";
import BudgetFooter from "./BudgetFooter";
import BudgetPrintActions from "./BudgetPrintActions";

interface BudgetDetailsProps {
  budget: Budget;
  onClose: () => void;
  onPrint?: () => void;
  onDownloadPDF?: () => void;
  onTransformToOrder?: Budget;
  printRef?: React.RefObject<HTMLDivElement>;
}

const BudgetDetails: React.FC<BudgetDetailsProps> = ({ 
  budget, 
  onClose, 
  onPrint, 
  onDownloadPDF, 
  onTransformToOrder,
  printRef 
}) => {
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit : "un";
  };

  const formattedDate = format(
    budget.created_at instanceof Date ? budget.created_at :
      budget.created_at ? new Date(budget.created_at) : new Date(),
    'dd/MM/yyyy'
  );

  const validityDate = format(
    budget.validity_date instanceof Date ? budget.validity_date :
      budget.validity_date ? new Date(budget.validity_date) : new Date(),
    'dd/MM/yyyy'
  );

  const handleTransformToOrder = () => {
    if (onTransformToOrder) {
      // Implementation for transforming budget to order
      console.log("Transforming budget to order", budget);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Conteúdo formatado para impressão */}
        <div ref={printRef} className="bg-white text-black">
          <BudgetCompanyHeader budgetDate={formattedDate} seller={budget.seller} />
          <BudgetCustomerInfo 
            customer={budget.customer} 
            observation={budget.observation}
          />

          {/* Lista de itens */}
          <div>
            <BudgetItemsTable 
              items={budget.items} 
              getProductName={getProductName}
              getProductUnit={getProductUnit}
            />
          </div>

          <BudgetFooter 
            total={budget.total}
            observations={budget.observation}
            validityDate={validityDate}
          />
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="flex-shrink-0 border-t bg-white p-6">
        <BudgetPrintActions
          onDownloadPDF={onDownloadPDF || (() => {})}
          onPrint={onPrint || (() => {})}
          onClose={onClose}
          onTransformToOrder={onTransformToOrder ? handleTransformToOrder : undefined}
        />
      </div>
    </div>
  );
};

export default BudgetDetails;

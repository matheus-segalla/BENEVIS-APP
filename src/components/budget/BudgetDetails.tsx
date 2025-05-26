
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
          <BudgetCompanyHeader formattedDate={formattedDate} />
          <BudgetCustomerInfo 
            customerName={budget.customer_name}
            customerPhone={budget.customer_phone}
            customerAddress={budget.customer_address}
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
            observations={budget.observations}
            validityDate={validityDate}
          />
        </div>
      </div>

      {/* Enhanced Footer with subtle styling */}
      <div className="flex-shrink-0 border-t border-budget-300 bg-gradient-to-r from-gray-50 to-budget-50 p-4 shadow-inner">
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

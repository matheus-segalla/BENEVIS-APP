
import React from "react";
import { format } from "date-fns";
import type { Budget } from "@/types/budget";
import { useData } from "@/context/DataContext";
import BudgetPrintContent from "./details/BudgetPrintContent";
import BudgetActionButtons from "./details/BudgetActionButtons";
import { useBudgetPrinting } from "./details/useBudgetPrinting";
import BudgetActionButtons2 from "./BudgetActionButtons";

interface BudgetDetailsProps {
  budget: Budget;
  onClose: () => void;
}

const BudgetDetails: React.FC<BudgetDetailsProps> = ({ budget, onClose }) => {
  const { products } = useData();
  const { printRef, handlePrint, handleDownloadPDF } = useBudgetPrinting();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const formattedDate = format(
    budget.order_date instanceof Date ? budget.order_date :
      budget.order_date ? new Date(budget.order_date) : new Date(),
    'dd/MM/yyyy'
  );

  const formattedValidityDate = format(
    budget.validity_date instanceof Date ? budget.validity_date :
      budget.validity_date ? new Date(budget.validity_date) : new Date(),
    'dd/MM/yyyy'
  );

  return (
    <div className="space-y-6">
      <BudgetPrintContent
        budget={budget}
        formattedDate={formattedDate}
        formattedValidityDate={formattedValidityDate}
        getProductName={getProductName}
        printRef={printRef}
      />

      <BudgetActionButtons
        onPrintPDF={handlePrint}
        onDownloadPDF={handleDownloadPDF}
        onClose={onClose}
      />
      
      <div className="border-t pt-4">
        <BudgetActionButtons2 
          isSubmitting={false} 
          isEditing={false}
          budget={budget}
        />
      </div>
    </div>
  );
};

export default BudgetDetails;

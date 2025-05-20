
import React from "react";
import type { Budget } from "@/types/budget";
import { useBudgetPrint } from "./useBudgetPrint";
import BudgetPrintActions from "./BudgetPrintActions";
import CustomerSelectionDialog from "./customerSelection/CustomerSelectionDialog";
import BudgetPrintContent from "./print/BudgetPrintContent";
import { useBudgetToOrder } from "@/hooks/budget/useBudgetToOrder";
import type { Customer } from "@/types/models";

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
  onPrint: externalPrint,
  onDownloadPDF: externalDownloadPDF,
  onTransformToOrder,
  printRef: externalPrintRef
}) => {
  const { printRef: localPrintRef, handlePrint, handleDownloadPDF, formatDate } = useBudgetPrint();
  const {
    isCustomerDialogOpen,
    setIsCustomerDialogOpen,
    getProductName,
    getProductUnit,
    handleTransformToOrder,
    handleCustomerSelected
  } = useBudgetToOrder(onTransformToOrder, onClose);

  // Use external printRef if provided, otherwise use local one
  const actualPrintRef = externalPrintRef || localPrintRef;
  
  const formattedDate = formatDate(budget.order_date);
  const formattedValidityDate = formatDate(budget.validity_date);

  return (
    <div className="space-y-6">
      {/* Conteúdo formatado para impressão */}
      <BudgetPrintContent
        ref={actualPrintRef}
        budget={budget}
        formattedDate={formattedDate}
        formattedValidityDate={formattedValidityDate}
        getProductName={getProductName}
        getProductUnit={getProductUnit}
      />
      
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

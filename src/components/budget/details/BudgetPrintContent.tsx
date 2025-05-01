
import React from "react";
import type { Budget } from "@/types/budget";
import BudgetHeader from "./BudgetHeader";
import BudgetCustomerInfo from "./BudgetCustomerInfo";
import BudgetItemsTable from "./BudgetItemsTable";
import BudgetTotal from "./BudgetTotal";
import BudgetObservations from "./BudgetObservations";
import BudgetValidity from "./BudgetValidity";

interface BudgetPrintContentProps {
  budget: Budget;
  formattedDate: string;
  formattedValidityDate: string;
  getProductName: (productId: string) => string;
  printRef: React.RefObject<HTMLDivElement>;
}

const BudgetPrintContent: React.FC<BudgetPrintContentProps> = ({
  budget,
  formattedDate,
  formattedValidityDate,
  getProductName,
  printRef
}) => {
  return (
    <div ref={printRef} className="p-6 bg-white rounded-md shadow-sm text-black">
      <BudgetHeader formattedDate={formattedDate} />
      <BudgetCustomerInfo budget={budget} />

      <div>
        <BudgetItemsTable items={budget.items} getProductName={getProductName} />
      </div>

      <BudgetTotal total={budget.total} />
      <BudgetObservations observations={budget.observations} />
      <BudgetValidity validityDate={formattedValidityDate} />
    </div>
  );
};

export default BudgetPrintContent;

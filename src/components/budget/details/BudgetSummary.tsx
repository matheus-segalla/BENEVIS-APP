
import React from "react";
import { formatCurrency } from "@/lib/format";

interface BudgetSummaryProps {
  total: number;
}

const BudgetSummary: React.FC<BudgetSummaryProps> = ({ total }) => {
  return (
    <div className="text-right font-bold text-lg">
      Total: {formatCurrency(total)}
    </div>
  );
};

export default BudgetSummary;


import React from "react";
import { formatCurrency } from "@/lib/format";

interface BudgetTotalProps {
  total: number;
}

const BudgetTotal: React.FC<BudgetTotalProps> = ({ total }) => {
  return (
    <div className="total text-right text-lg font-bold mt-4">
      Total: {formatCurrency(Number(total))}
    </div>
  );
};

export default BudgetTotal;

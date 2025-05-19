
import React from "react";
import { formatCurrency } from "@/lib/format";

interface BudgetFooterProps {
  total: number;
  observations?: string;
  validityDate: string;
}

const BudgetFooter: React.FC<BudgetFooterProps> = ({ total, observations, validityDate }) => {
  return (
    <>
      {/* Total */}
      <div className="text-right text-base font-bold mt-2">
        Total: {formatCurrency(Number(total))}
      </div>

      {/* Observações */}
      {observations && (
        <div className="mt-2 text-xs">
          <h3 className="font-bold">Observações:</h3>
          <p>{observations}</p>
        </div>
      )}

      {/* Validade */}
      <div className="text-right text-xs mt-2">
        <p>Validade do orçamento: {validityDate}</p>
      </div>
    </>
  );
};

export default BudgetFooter;

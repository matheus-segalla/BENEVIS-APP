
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
      <div className="total text-right text-lg font-bold mt-4">
        Total: {formatCurrency(Number(total))}
      </div>

      {/* Observações */}
      {observations && (
        <div className="observations mt-4">
          <h3 className="font-bold">Observações:</h3>
          <p>{observations}</p>
        </div>
      )}

      {/* Validade */}
      <div className="validity text-right mt-4">
        <p>Validade do orçamento: {validityDate}</p>
      </div>
    </>
  );
};

export default BudgetFooter;

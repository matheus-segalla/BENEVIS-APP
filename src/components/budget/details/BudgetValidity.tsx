
import React from "react";

interface BudgetValidityProps {
  validityDate: string;
}

const BudgetValidity: React.FC<BudgetValidityProps> = ({ validityDate }) => {
  return (
    <div className="validity text-right mt-4">
      <p>Validade do orçamento: {validityDate}</p>
    </div>
  );
};

export default BudgetValidity;

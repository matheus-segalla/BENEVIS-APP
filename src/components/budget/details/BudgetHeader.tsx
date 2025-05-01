
import React from "react";
import { format } from "date-fns";

interface BudgetHeaderProps {
  formattedDate: string;
}

const BudgetHeader: React.FC<BudgetHeaderProps> = ({ formattedDate }) => {
  return (
    <div className="company-header text-center my-4">
      <h1 className="text-2xl font-bold uppercase">ORÇAMENTO</h1>
      <p className="text-sm mt-2">
        Rua João Alves de Godoi, nº44 - Telefone: (11) 4018-4677 - {formattedDate}
      </p>
    </div>
  );
};

export default BudgetHeader;


import React from "react";

interface BudgetCompanyHeaderProps {
  formattedDate: string;
}

const BudgetCompanyHeader: React.FC<BudgetCompanyHeaderProps> = ({
  formattedDate
}) => {
  return (
    <div className="company-header">
      <div>
        <h1 className="">Benevis Materiais para Construção</h1>
        <h2 className="text-xl font-semibold uppercase mt-1">ORÇAMENTO</h2>
        <p className="">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
      </div>
      <div>
        <p className=""><strong>Data:</strong> {formattedDate}</p>
      </div>
    </div>
  );
};

export default BudgetCompanyHeader;

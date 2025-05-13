import React from "react";
interface BudgetCompanyHeaderProps {
  formattedDate: string;
}
const BudgetCompanyHeader: React.FC<BudgetCompanyHeaderProps> = ({
  formattedDate
}) => {
  return <div className="company-header text-center my-4">
      <h1 className="text-2xl font-bold">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
      <h2 className="text-xl font-semibold uppercase mt-1">ORÇAMENTO</h2>
      <p className="text-sm mt-2">
        Rua João Alves de Godoi, nº44 - Telefone: (11) 4018-4677 - {formattedDate}
      </p>
    </div>;
};
export default BudgetCompanyHeader;
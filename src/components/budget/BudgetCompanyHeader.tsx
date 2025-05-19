
import React from "react";
interface BudgetCompanyHeaderProps {
  formattedDate: string;
}
const BudgetCompanyHeader: React.FC<BudgetCompanyHeaderProps> = ({
  formattedDate
}) => {
  return (
    <div className="flex justify-between items-center border-b border-gray-200 pb-2 mb-2">
      <div>
        <h1 className="text-base font-bold">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
        <h2 className="text-xs font-bold uppercase">ORÇAMENTO</h2>
      </div>
      <div>
        <p className="text-xs"><strong>Data:</strong> {formattedDate}</p>
      </div>
    </div>
  );
};
export default BudgetCompanyHeader;

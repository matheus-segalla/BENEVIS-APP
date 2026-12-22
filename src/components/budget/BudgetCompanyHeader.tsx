import React from "react";
import { COMPANY_INFO } from "@/constants/business";

interface BudgetCompanyHeaderProps {
  formattedDate: string;
}

const BudgetCompanyHeader: React.FC<BudgetCompanyHeaderProps> = ({
  formattedDate
}) => {
  return (
    <div className="company-header text-center my-4">
      <h1 className="text-2xl font-bold">{COMPANY_INFO.name}</h1>
      <h2 className="text-xl font-semibold uppercase mt-1">ORÇAMENTO</h2>
      <p className="text-sm mt-2">
        {COMPANY_INFO.budgetAddressLine} - {formattedDate}
      </p>
    </div>
  );
};

export default BudgetCompanyHeader;
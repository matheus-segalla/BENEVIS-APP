
import React from "react";
import type { Budget } from "@/types/budget";

interface BudgetCustomerInfoProps {
  budget: Budget;
}

const BudgetCustomerInfo: React.FC<BudgetCustomerInfoProps> = ({ budget }) => {
  return (
    <div className="customer-info grid grid-cols-2 gap-4 text-sm mb-4">
      <div>
        <strong>Nome: </strong>
        <span>{budget.customer_name || "Cliente não encontrado"}</span>
      </div>
      <div>
        <strong>Telefone: </strong>
        <span>{budget.customer_phone || "-"}</span>
      </div>
      <div className="address col-span-2">
        <strong>Endereço: </strong>
        <span>{budget.customer_address || "-"}</span>
      </div>
    </div>
  );
};

export default BudgetCustomerInfo;


import React from "react";

interface BudgetCustomerInfoProps {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
}

const BudgetCustomerInfo: React.FC<BudgetCustomerInfoProps> = ({ 
  customerName, 
  customerPhone, 
  customerAddress 
}) => {
  return (
    <div className="customer-info grid grid-cols-2 gap-4 text-sm mb-4">
      <div>
        <strong>Nome: </strong>
        <span>{customerName || "Cliente não encontrado"}</span>
      </div>
      <div>
        <strong>Telefone: </strong>
        <span>{customerPhone || "-"}</span>
      </div>
      <div className="address col-span-2">
        <strong>Endereço: </strong>
        <span>{customerAddress || "-"}</span>
      </div>
    </div>
  );
};

export default BudgetCustomerInfo;

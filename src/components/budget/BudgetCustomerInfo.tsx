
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
    <div className="grid grid-cols-2 gap-2 mb-2 text-xs">
      <div>
        <strong>Nome: </strong>
        <span>{customerName || "Cliente não encontrado"}</span>
      </div>
      <div>
        <strong>Telefone: </strong>
        <span>{customerPhone || "-"}</span>
      </div>
      <div className="col-span-2">
        <strong>Endereço: </strong>
        <span>{customerAddress || "-"}</span>
      </div>
    </div>
  );
};

export default BudgetCustomerInfo;

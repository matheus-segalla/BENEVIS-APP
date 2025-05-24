
import React from "react";

type CustomerResultsInfoProps = {
  filteredCount: number;
  totalWithoutAccounts: number;
  startIndex: number;
  endIndex: number;
};

const CustomerResultsInfo: React.FC<CustomerResultsInfoProps> = ({
  filteredCount,
  totalWithoutAccounts,
  startIndex,
  endIndex,
}) => {
  return (
    <div className="text-sm text-gray-600">
      {filteredCount === 0 ? (
        totalWithoutAccounts === 0 
          ? "Todos os clientes já possuem conta"
          : "Nenhum cliente encontrado"
      ) : (
        `Mostrando ${startIndex + 1}-${Math.min(endIndex, filteredCount)} de ${filteredCount} clientes`
      )}
    </div>
  );
};

export default CustomerResultsInfo;

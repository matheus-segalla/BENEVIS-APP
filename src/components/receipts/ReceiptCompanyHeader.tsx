
import React from "react";

type ReceiptCompanyHeaderProps = {
  formattedDate: string;
};

const ReceiptCompanyHeader: React.FC<ReceiptCompanyHeaderProps> = ({
  formattedDate
}) => {
  return (
    <div className="flex justify-between items-center border-b border-gray-200 pb-2 mb-2">
      <div>
        <h1 className="text-base font-bold uppercase">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
        <p className="text-xs text-gray-600">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
      </div>
      <div>
        <p className="text-xs"><strong>Data:</strong> {formattedDate}</p>
      </div>
    </div>
  );
};

export default ReceiptCompanyHeader;

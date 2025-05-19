
import React from "react";

type ReceiptCompanyHeaderProps = {
  formattedDate: string;
};

const ReceiptCompanyHeader: React.FC<ReceiptCompanyHeaderProps> = ({
  formattedDate
}) => {
  return (
    <>
      <div className="text-center border-b border-gray-200 pb-3 mb-4">
        <h1 className="text-xl font-bold uppercase">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
        <p className="text-sm text-gray-600">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
      </div>
      <div className="text-right mb-4">
        <p className="text-sm"><strong>Data:</strong> {formattedDate}</p>
      </div>
    </>
  );
};

export default ReceiptCompanyHeader;

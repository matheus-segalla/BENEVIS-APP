
import React from "react";

type OrderDetailsHeaderProps = {
  formattedDate: string;
};

const OrderDetailsHeader: React.FC<OrderDetailsHeaderProps> = ({
  formattedDate
}) => {
  return (
    <div className="company-header flex justify-between items-center border-b border-gray-200 pb-4 mb-6">
      <div>
        <h1 className="text-xl font-bold uppercase">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
        <p className="text-sm text-gray-600">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
      </div>
      <div>
        <p className="text-sm"><strong>Data:</strong> {formattedDate}</p>
      </div>
    </div>
  );
};

export default OrderDetailsHeader;

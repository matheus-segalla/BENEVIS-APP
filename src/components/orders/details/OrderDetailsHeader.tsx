
import React from "react";

type OrderDetailsHeaderProps = {
  formattedDate: string;
};

const OrderDetailsHeader: React.FC<OrderDetailsHeaderProps> = ({ formattedDate }) => {
  return (
    <div className="company-header text-center mb-6">
      <h1 className="text-2xl font-bold uppercase">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
      <p className="text-sm mt-1">
        Rua João Alves de Godoi, nº44 - Telefone: (11) 4018-4677 - {formattedDate}
      </p>
    </div>
  );
};

export default OrderDetailsHeader;

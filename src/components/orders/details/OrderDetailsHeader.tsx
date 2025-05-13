import React from "react";
type OrderDetailsHeaderProps = {
  formattedDate: string;
};
const OrderDetailsHeader: React.FC<OrderDetailsHeaderProps> = ({
  formattedDate
}) => {
  return <div className="company-header">
      <div>
        <h1 className="">Benevis Materiais para Construção</h1>
        <p className="">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
      </div>
      <div>
        <p className=""><strong>Data:</strong> {formattedDate}</p>
      </div>
    </div>;
};
export default OrderDetailsHeader;
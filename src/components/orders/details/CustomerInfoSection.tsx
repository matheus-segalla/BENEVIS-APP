
import React from "react";
import type { Order } from "@/types/orders";

type CustomerInfoSectionProps = {
  customer?: Order["customer"];
};

const CustomerInfoSection: React.FC<CustomerInfoSectionProps> = ({ customer }) => {
  return (
    <div className="customer-info grid grid-cols-2 gap-4 text-sm mb-4">
      <div>
        <strong>Nome: </strong>
        <span>{customer?.name || "Cliente não encontrado"}</span>
      </div>
      <div>
        <strong>Telefone: </strong>
        <span>{customer?.phone || "-"}</span>
      </div>
      <div className="address col-span-2">
        <strong>Endereço: </strong>
        <span>{customer?.address || "-"}</span>
      </div>
    </div>
  );
};

export default CustomerInfoSection;

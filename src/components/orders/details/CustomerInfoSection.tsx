
import React from "react";
import type { Order } from "@/types/orders";

type CustomerInfoSectionProps = {
  customer?: Order["customer"];
};

const CustomerInfoSection: React.FC<CustomerInfoSectionProps> = ({ customer }) => {
  return (
    <div className="customer-info grid grid-cols-2 gap-4 mb-4">
      <div>
        <strong className="inline-block mr-1">Nome:</strong>
        <span>{customer?.name || "Cliente não encontrado"}</span>
      </div>
      <div>
        <strong className="inline-block mr-1">Telefone:</strong>
        <span>{customer?.phone || "-"}</span>
      </div>
      <div className="col-span-2">
        <strong className="inline-block mr-1">Endereço:</strong>
        <span>{customer?.address || "-"}</span>
      </div>
    </div>
  );
};

export default CustomerInfoSection;

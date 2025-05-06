
import React from "react";
import type { Customer } from "@/types/models";

interface AccountCustomerInfoProps {
  customer: Customer;
}

const AccountCustomerInfo = ({ customer }: AccountCustomerInfoProps) => {
  return (
    <div className="bg-gray-50 p-4 rounded-md">
      <h3 className="text-lg font-bold">{customer.name}</h3>
      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <p className="text-sm text-gray-500">Telefone</p>
          <p>{customer.phone || "Não informado"}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Endereço</p>
          <p>{customer.address || "Não informado"}</p>
        </div>
      </div>
    </div>
  );
};

export default AccountCustomerInfo;

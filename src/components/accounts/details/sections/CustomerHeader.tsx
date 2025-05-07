
import React from "react";
import { formatCurrency } from "@/lib/format";
import AccountPrintButton from "../AccountPrintButton";
import type { Customer } from "@/types/models";

type CustomerHeaderProps = {
  customer: Customer;
  accountBalance: number;
  onPrint: () => void;
};

const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  customer,
  accountBalance,
  onPrint
}) => {
  return (
    <div className="border-b pb-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight uppercase">{customer.name}</h1>
        <div className="flex items-center gap-4">
          <AccountPrintButton onPrint={onPrint} />
          <div className="text-2xl font-bold text-red-600">
            Saldo: {formatCurrency(accountBalance)}
          </div>
        </div>
      </div>
      
      <div className="text-gray-500 mt-1">
        {customer.address && (
          <div className="flex">
            <span className="font-semibold mr-1">Endereço:</span>
            <span className="uppercase">{customer.address}</span>
          </div>
        )}
        {customer.phone && (
          <div className="flex">
            <span className="font-semibold mr-1">Telefone:</span>
            <span>{customer.phone}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerHeader;

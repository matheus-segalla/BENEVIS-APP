
import React from "react";
import { formatCurrency } from "@/lib/format";
import AccountPrintButton from "../AccountPrintButton";
import type { Customer } from "@/types/models";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BanknoteIcon } from "lucide-react";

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
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-3xl font-bold tracking-tight uppercase">{customer.name}</h1>
        <div className="flex items-center gap-4">
          <AccountPrintButton onPrint={onPrint} />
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

      {/* Enhanced balance display */}
      <div className="mt-4">
        <Alert className={accountBalance > 0 ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"}>
          <BanknoteIcon className={accountBalance > 0 ? "text-red-600" : "text-green-600"} />
          <AlertDescription>
            <span className="text-lg font-bold">
              Saldo: {formatCurrency(accountBalance)}
            </span>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
};

export default CustomerHeader;

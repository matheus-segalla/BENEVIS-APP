
import React from "react";
import { formatCurrency } from "@/lib/format";

interface AccountSummaryProps {
  totalItems: number;
  totalPayments: number;
  currentBalance: number;
}

const AccountSummary = ({ totalItems, totalPayments, currentBalance }: AccountSummaryProps) => {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="bg-gray-50 p-4 rounded-md">
        <p className="text-sm text-gray-500">Total de Itens</p>
        <p className="text-xl font-bold">{formatCurrency(totalItems)}</p>
      </div>
      <div className="bg-gray-50 p-4 rounded-md">
        <p className="text-sm text-gray-500">Total Pago</p>
        <p className="text-xl font-bold text-green-600">{formatCurrency(totalPayments)}</p>
      </div>
      <div className="bg-gray-50 p-4 rounded-md">
        <p className="text-sm text-gray-500">Saldo Atual</p>
        <p className="text-xl font-bold text-red-600">{formatCurrency(currentBalance)}</p>
      </div>
    </div>
  );
};

export default AccountSummary;

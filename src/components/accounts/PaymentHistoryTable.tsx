
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import type { AccountPayment } from "@/types/models";

interface PaymentHistoryTableProps {
  payments: AccountPayment[];
}

const PaymentHistoryTable = ({ payments }: PaymentHistoryTableProps) => {
  return (
    <div>
      <h4 className="font-medium mb-2">Histórico de Pagamentos</h4>
      <div className="border rounded-md overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left">Data</th>
              <th className="px-4 py-2 text-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-4 py-4 text-center text-gray-500">
                  Nenhum pagamento registrado
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.id} className="border-t">
                  <td className="px-4 py-2">
                    {payment.date instanceof Date
                      ? format(payment.date, 'dd/MM/yyyy')
                      : format(new Date(payment.date), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-4 py-2 text-right text-green-600">
                    {formatCurrency(payment.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentHistoryTable;

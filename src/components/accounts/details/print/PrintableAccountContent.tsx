
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import OrderDetailsHeader from "@/components/orders/details/OrderDetailsHeader";
import type { Customer } from "@/types/models";

type PrintableAccountContentProps = {
  account: any;
  customer: Customer;
  items: any[];
  payments: any[];
};

const PrintableAccountContent: React.FC<PrintableAccountContentProps> = ({
  account,
  customer,
  items,
  payments
}) => {
  const formattedDate = format(new Date(), 'dd/MM/yyyy');
  
  // Combine items and payments for a chronological display
  const allTransactions = [
    ...items,
    ...payments.map(payment => ({
      ...payment,
      description: "Pagamento recebido",
      amount: payment.valor_pago || payment.amount,
      type: "credit",
      created_at: payment.data_pagamento || payment.date
    }))
  ].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  
  return (
    <>
      <OrderDetailsHeader formattedDate={formattedDate} />
      
      {/* Customer Information */}
      <div className="customer-info mb-6">
        <div>
          <strong>Cliente:</strong>
          {customer.name}
        </div>
        <div>
          <strong>Telefone:</strong>
          {customer.phone || "Não informado"}
        </div>
        <div className="address">
          <strong>Endereço:</strong>
          {customer.address || "Não informado"}
        </div>
        <div>
          <strong>Saldo em conta:</strong>
          <span className={account.balance > 0 ? "text-red-600" : "text-green-600"}>
            {formatCurrency(account.balance)}
          </span>
        </div>
      </div>

      {/* Account Transactions - Updated Layout */}
      <div className="mb-6">
        <h2 className="font-bold text-xl mb-2">Movimentações da Conta</h2>
        <table className="w-full">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Valor</th>
              <th>Data</th>
              <th>Retirada por</th>
            </tr>
          </thead>
          <tbody>
            {allTransactions.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center">Nenhuma movimentação registrada</td>
              </tr>
            ) : (
              allTransactions.map((transaction, index) => {
                const isPayment = transaction.type === 'credit' && transaction.description === 'Pagamento recebido';
                return (
                  <tr key={transaction.id || `transaction-${index}`}>
                    <td className={isPayment ? "underline" : ""}>
                      {transaction.description}
                    </td>
                    <td className={transaction.type === 'debit' ? "text-red-600" : "text-green-600"}>
                      {transaction.type === 'credit' ? '-' : ''}{formatCurrency(transaction.amount)}
                    </td>
                    <td>
                      {format(new Date(transaction.created_at || transaction.retirada_em || transaction.data_pagamento), 'dd/MM/yyyy')}
                    </td>
                    <td>{transaction.retirada_por || "-"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Total Paid Section */}
      <div className="text-right font-bold text-lg mt-6">
        Total Pago: {formatCurrency(account.total_abatido || 0)}
      </div>
    </>
  );
};

export default PrintableAccountContent;

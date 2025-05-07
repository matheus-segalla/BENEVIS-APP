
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

      {/* Account Transactions */}
      <div className="mb-6">
        <h2 className="font-bold text-xl mb-2">Movimentações da Conta</h2>
        <table className="w-full">
          <thead>
            <tr>
              <th>Data</th>
              <th>Descrição</th>
              <th>Valor</th>
              <th>Retirada por</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center">Nenhuma movimentação registrada</td>
              </tr>
            ) : (
              // Sort items by creation date (most recent first)
              [...items].sort((a, b) => 
                new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              ).map((item) => (
                <tr key={item.id}>
                  <td>{format(new Date(item.created_at), 'dd/MM/yyyy')}</td>
                  <td>
                    {item.product_id && item.quantity ? (
                      <div>
                        {item.description} ({item.quantity} x {formatCurrency(item.unit_price)})
                      </div>
                    ) : (
                      item.description
                    )}
                  </td>
                  <td className={item.type === 'debit' ? "text-red-600" : "text-green-600"}>
                    {formatCurrency(item.amount)}
                  </td>
                  <td>{item.retirada_por || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Payments */}
      <div>
        <h2 className="font-bold text-xl mb-2">Pagamentos</h2>
        <table className="w-full">
          <thead>
            <tr>
              <th>Data</th>
              <th>Valor</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan={2} className="text-center">Nenhum pagamento registrado</td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{format(new Date(payment.data_pagamento), 'dd/MM/yyyy')}</td>
                  <td className="text-green-600">{formatCurrency(payment.valor_pago)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default PrintableAccountContent;

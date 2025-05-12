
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
  
  // Create a list of payment IDs to avoid duplicates
  const paymentIds = payments.map(payment => payment.id);
  
  // Filter items to remove any that are already represented as payments
  const filteredItems = items.filter(item => {
    // If it's a payment (credit item with 'Pagamento recebido' description),
    // we need to check if we already have this payment in the payments array
    if (item.type === 'credit' && item.description === 'Pagamento recebido') {
      // For payment items, we don't have a direct payment_id reference
      // So we'll need to try to match based on amount and date
      return false; // Skip all credit items that are payments
    }
    return true; // Keep all other items
  });
  
  // Process payments separately
  const processedPayments = payments.map(payment => ({
    ...payment,
    description: "Pagamento recebido",
    amount: payment.valor_pago || payment.amount,
    type: "credit",
    created_at: payment.data_pagamento || payment.date
  }));
  
  // Combine filtered items and processed payments for chronological display
  const allTransactions = [
    ...filteredItems,
    ...processedPayments
  ].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Calculate total account value (sum of all debit transactions)
  const totalAccountValue = items
    .filter(item => item.type === 'debit')
    .reduce((sum, item) => sum + item.amount, 0);
  
  // Create a dummy ID for the header and use empty functions for the actions
  const dummyOrderId = account.id || "print";
  const dummyDate = new Date();
  const noop = () => {};
  
  return (
    <>
      <OrderDetailsHeader 
        orderId={dummyOrderId}
        orderDate={dummyDate}
        onPrint={noop}
        onClose={noop}
        formattedDate={formattedDate}
      />
      
      {/* Customer Information */}
      <div className="customer-info">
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
      </div>

      {/* Account Transactions */}
      <div>
        <table>
          <thead>
            <tr>
              <th>Qtd</th>
              <th>Un</th>
              <th>Produto</th>
              <th>Valor Unit</th>
              <th>Subtotal</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {allTransactions.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center">Nenhuma movimentação registrada</td>
              </tr>
            ) : (
              allTransactions.map((transaction, index) => {
                const isPayment = transaction.type === 'credit' && transaction.description === 'Pagamento recebido';
                return (
                  <tr key={transaction.id || `transaction-${index}`}>
                    <td className="text-center">
                      {transaction.quantity || "-"}
                    </td>
                    <td className="text-center">
                      {transaction.unit || "-"}
                    </td>
                    <td className={isPayment ? "underline" : ""}>
                      {transaction.description}
                      {transaction.observation && 
                        <div className="text-sm text-gray-500 italic">{transaction.observation}</div>
                      }
                    </td>
                    <td className="text-right">
                      {transaction.unit_price ? formatCurrency(transaction.unit_price) : "-"}
                    </td>
                    <td className={`text-right ${transaction.type === 'debit' ? "text-red-600" : "text-green-600"}`}>
                      {transaction.type === 'credit' ? '-' : ''}{formatCurrency(transaction.amount)}
                    </td>
                    <td className="text-center">
                      {format(new Date(transaction.created_at || transaction.retirada_em || transaction.data_pagamento), 'dd/MM/yyyy')}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Financial Summary - Use the financial-summary-compact class for horizontal layout */}
      <div className="financial-summary-compact">
        <div className="summary-item">
          <span className="summary-label">Total:</span>
          <span className="summary-value">{formatCurrency(totalAccountValue || 0)}</span>
        </div>
        <div className="summary-separator">|</div>
        <div className="summary-item">
          <span className="summary-label">Pagamentos:</span>
          <span className="summary-value credit">{formatCurrency(account.total_abatido || 0)}</span>
        </div>
        <div className="summary-separator">|</div>
        <div className="summary-item total">
          <span className="summary-label">Restante:</span>
          <span className="summary-value highlight">{formatCurrency(account.balance || 0)}</span>
        </div>
      </div>
    </>
  );
};

export default PrintableAccountContent;

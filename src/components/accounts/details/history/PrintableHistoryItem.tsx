
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import OrderDetailsHeader from "@/components/orders/details/OrderDetailsHeader";

type PrintableHistoryItemProps = {
  record: any;
};

const PrintableHistoryItem: React.FC<PrintableHistoryItemProps> = ({ record }) => {
  const formattedDate = format(new Date(), 'dd/MM/yyyy');
  const clearDate = format(new Date(record.cleared_at), 'dd/MM/yyyy');
  
  // Calculate total debits and credits
  const totalDebits = record.items
    .filter((item: any) => item.type === 'debit')
    .reduce((sum: number, item: any) => sum + Number(item.amount), 0);
    
  const totalCredits = record.payments
    .reduce((sum: number, payment: any) => sum + Number(payment.valor_pago || payment.amount), 0);
  
  // Create a dummy ID for the header and use empty functions for the actions
  const dummyOrderId = record.id || "print";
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
      
      <div className="company-header text-center">
        <h1>Extrato de Quitação</h1>
        <p>Data da quitação: {clearDate}</p>
      </div>

      {/* Products/Services Section */}
      <div>
        <h2>Produtos/Serviços</h2>
        <table>
          <thead>
            <tr>
              <th>Qtd</th>
              <th>Un</th>
              <th>Descrição</th>
              <th>Valor Unit.</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {record.items.filter((item: any) => item.type === 'debit').length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center">Nenhum item registrado</td>
              </tr>
            ) : (
              record.items
                .filter((item: any) => item.type === 'debit')
                .map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="text-center">{item.quantity || "1"}</td>
                    <td className="text-center">{item.unit || "-"}</td>
                    <td>
                      {item.description}
                      {item.observation && 
                        <div className="text-sm text-gray-500 italic">{item.observation}</div>
                      }
                    </td>
                    <td className="text-right">
                      {item.unit_price ? formatCurrency(item.unit_price) : "-"}
                    </td>
                    <td className="text-right text-red-600">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))
            )}
            <tr>
              <td colSpan={4} className="text-right font-bold">Total de Débitos:</td>
              <td className="text-right text-red-600 font-bold">{formatCurrency(totalDebits)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Payments Section */}
      <div>
        <h2>Pagamentos Realizados</h2>
        <table>
          <thead>
            <tr>
              <th>Data</th>
              <th colSpan={2}>Valor</th>
            </tr>
          </thead>
          <tbody>
            {record.payments.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center">Nenhum pagamento registrado</td>
              </tr>
            ) : (
              record.payments.map((payment: any, index: number) => (
                <tr key={index}>
                  <td>
                    {payment.data_pagamento
                      ? format(new Date(payment.data_pagamento), "dd/MM/yyyy")
                      : format(new Date(payment.date), "dd/MM/yyyy")}
                  </td>
                  <td colSpan={2} className="text-right text-green-600">
                    {formatCurrency(payment.valor_pago || payment.amount)}
                  </td>
                </tr>
              ))
            )}
            <tr>
              <td className="text-right font-bold">Total de Créditos:</td>
              <td colSpan={2} className="text-right text-green-600 font-bold">{formatCurrency(totalCredits)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Use the financial-summary-compact class for horizontal layout */}
      <div className="financial-summary-compact">
        <div className="summary-item">
          <span className="summary-label">Total:</span>
          <span className="summary-value">{formatCurrency(totalDebits)}</span>
        </div>
        <div className="summary-separator">|</div>
        <div className="summary-item">
          <span className="summary-label">Pagamentos:</span>
          <span className="summary-value credit">{formatCurrency(totalCredits)}</span>
        </div>
        <div className="summary-separator">|</div>
        <div className="summary-item total">
          <span className="summary-label">Quitado:</span>
          <span className="summary-value highlight">{formatCurrency(record.balance_before)}</span>
        </div>
      </div>
    </>
  );
};

export default PrintableHistoryItem;

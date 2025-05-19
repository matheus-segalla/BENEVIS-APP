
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
  
  return (
    <div className="print-content p-2">
      <OrderDetailsHeader formattedDate={formattedDate} />
      
      <div className="text-center mb-2">
        <h1 className="text-base font-bold">Extrato de Quitação</h1>
        <p className="text-xs">Data da quitação: {clearDate}</p>
      </div>

      {/* Products/Services Section */}
      <div className="mb-2">
        <h2 className="text-sm font-bold mb-1">Produtos/Serviços</h2>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border border-gray-300 py-0.5 px-1 bg-gray-100">Qtd</th>
              <th className="border border-gray-300 py-0.5 px-1 bg-gray-100">Un</th>
              <th className="border border-gray-300 py-0.5 px-1 bg-gray-100">Descrição</th>
              <th className="border border-gray-300 py-0.5 px-1 bg-gray-100 text-right">Valor Unit.</th>
              <th className="border border-gray-300 py-0.5 px-1 bg-gray-100 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {record.items.filter((item: any) => item.type === 'debit').length === 0 ? (
              <tr>
                <td colSpan={5} className="border border-gray-300 py-0.5 px-1 text-center">Nenhum item registrado</td>
              </tr>
            ) : (
              record.items
                .filter((item: any) => item.type === 'debit')
                .map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="border border-gray-300 py-0.5 px-1 text-center">{item.quantity || "1"}</td>
                    <td className="border border-gray-300 py-0.5 px-1 text-center">{item.unit || "-"}</td>
                    <td className="border border-gray-300 py-0.5 px-1">
                      {item.description}
                      {item.observation && 
                        <div className="text-xs text-gray-500 italic">{item.observation}</div>
                      }
                    </td>
                    <td className="border border-gray-300 py-0.5 px-1 text-right">
                      {item.unit_price ? formatCurrency(item.unit_price) : "-"}
                    </td>
                    <td className="border border-gray-300 py-0.5 px-1 text-right text-red-600">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))
            )}
            <tr>
              <td colSpan={4} className="border border-gray-300 py-0.5 px-1 text-right font-bold">Total de Débitos:</td>
              <td className="border border-gray-300 py-0.5 px-1 text-right text-red-600 font-bold">{formatCurrency(totalDebits)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Payments Section */}
      <div className="mb-2">
        <h2 className="text-sm font-bold mb-1">Pagamentos Realizados</h2>
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border border-gray-300 py-0.5 px-1 bg-gray-100">Data</th>
              <th colSpan={2} className="border border-gray-300 py-0.5 px-1 bg-gray-100 text-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {record.payments.length === 0 ? (
              <tr>
                <td colSpan={3} className="border border-gray-300 py-0.5 px-1 text-center">Nenhum pagamento registrado</td>
              </tr>
            ) : (
              record.payments.map((payment: any, index: number) => (
                <tr key={index}>
                  <td className="border border-gray-300 py-0.5 px-1">
                    {payment.data_pagamento
                      ? format(new Date(payment.data_pagamento), "dd/MM/yyyy")
                      : format(new Date(payment.date), "dd/MM/yyyy")}
                  </td>
                  <td colSpan={2} className="border border-gray-300 py-0.5 px-1 text-right text-green-600">
                    {formatCurrency(payment.valor_pago || payment.amount)}
                  </td>
                </tr>
              ))
            )}
            <tr>
              <td className="border border-gray-300 py-0.5 px-1 text-right font-bold">Total de Créditos:</td>
              <td colSpan={2} className="border border-gray-300 py-0.5 px-1 text-right text-green-600 font-bold">{formatCurrency(totalCredits)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Use the financial-summary-compact class for horizontal layout */}
      <div className="flex justify-between items-center border-t border-gray-200 pt-1 mt-2 text-xs">
        <div className="flex-1 text-center">
          <span className="font-bold mr-1">Total:</span>
          <span>{formatCurrency(totalDebits)}</span>
        </div>
        <div className="border-l border-gray-300 h-4 mx-2"></div>
        <div className="flex-1 text-center">
          <span className="font-bold mr-1">Pagamentos:</span>
          <span className="text-green-600">{formatCurrency(totalCredits)}</span>
        </div>
        <div className="border-l border-gray-300 h-4 mx-2"></div>
        <div className="flex-1 text-center">
          <span className="font-bold mr-1">Quitado:</span>
          <span className="font-bold text-orange-600">{formatCurrency(record.balance_before)}</span>
        </div>
      </div>
    </div>
  );
};

export default PrintableHistoryItem;

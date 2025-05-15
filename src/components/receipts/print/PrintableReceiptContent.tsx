
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/types/receipts";
import { useData } from "@/context/DataContext";

type PrintableReceiptContentProps = {
  receipt: Receipt;
};

const PrintableReceiptContent: React.FC<PrintableReceiptContentProps> = ({ receipt }) => {
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };
  
  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit || "un" : "un";
  };

  const formatDate = (date: Date) => {
    return format(date, "dd/MM/yyyy");
  };

  const formattedDate = formatDate(receipt.receipt_date);
  
  // Calculate subtotal
  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  return (
    <div className="print-content p-4">
      {/* Company header - Simple version similar to the image */}
      <div className="text-center border-b border-gray-300 pb-3 mb-4">
        <h1 className="text-xl font-bold uppercase">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
        <p className="text-sm">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
      </div>
      
      {/* Date in the right corner */}
      <div className="text-right mb-4">
        <p><strong>Data:</strong> {formattedDate}</p>
      </div>
      
      {/* Customer Information in two columns */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <p><strong>Nome:</strong> {receipt.client_name || '-'}</p>
        </div>
        <div>
          <p><strong>Telefone:</strong> {receipt.client_phone || '-'}</p>
        </div>
        <div>
          <p><strong>Endereço:</strong> {receipt.client_address || '-'}</p>
        </div>
        <div>
          <p><strong>Observações:</strong> {receipt.observation || '-'}</p>
        </div>
      </div>
      
      {/* Table of items - Clean and simple like in the image */}
      <table className="w-full border-collapse mb-8">
        <thead>
          <tr>
            <th className="border border-gray-300 py-1 px-2 text-left bg-gray-100">QTD.</th>
            <th className="border border-gray-300 py-1 px-2 text-left bg-gray-100">UNID.</th>
            <th className="border border-gray-300 py-1 px-2 text-left bg-gray-100">PRODUTO</th>
            <th className="border border-gray-300 py-1 px-2 text-right bg-gray-100">VALOR UNITÁRIO</th>
            <th className="border border-gray-300 py-1 px-2 text-right bg-gray-100">SUBTOTAL</th>
          </tr>
        </thead>
        <tbody>
          {receipt.items && receipt.items.length > 0 ? (
            receipt.items.map((item, index) => (
              <tr key={index}>
                <td className="border border-gray-300 py-1 px-2">{item.quantity}</td>
                <td className="border border-gray-300 py-1 px-2">{getProductUnit(item.product_id)}</td>
                <td className="border border-gray-300 py-1 px-2">
                  {getProductName(item.product_id)}
                  {item.observation && (
                    <div className="text-sm text-gray-500">{item.observation}</div>
                  )}
                </td>
                <td className="border border-gray-300 py-1 px-2 text-right">{formatCurrency(item.unit_price)}</td>
                <td className="border border-gray-300 py-1 px-2 text-right">{formatCurrency(item.subtotal)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="border border-gray-300 py-1 px-2 text-center">
                Nenhum item no recibo
              </td>
            </tr>
          )}
          <tr>
            <td colSpan={4} className="border border-gray-300 py-1 px-2 text-right font-bold">Total</td>
            <td className="border border-gray-300 py-1 px-2 text-right font-bold">{formatCurrency(subtotal)}</td>
          </tr>
          {hasDiscount && (
            <tr>
              <td colSpan={4} className="border border-gray-300 py-1 px-2 text-right font-bold">Desconto</td>
              <td className="border border-gray-300 py-1 px-2 text-right font-bold">{formatCurrency(receipt.discount)}</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Total display - Right aligned like the image */}
      <div className="text-right font-bold text-xl mt-4">
        Total: {formatCurrency(finalTotal)}
      </div>
      
      {/* Footer with print date - small and discreet */}
      <div className="mt-12 pt-4 text-xs text-gray-500 text-center">
        Documento impresso em {format(new Date(), "dd/MM/yyyy 'às' HH:mm")}
      </div>
    </div>
  );
};

export default PrintableReceiptContent;

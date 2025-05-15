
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
  
  // Calculate subtotal and check if discount exists
  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  return (
    <div className="print-content p-6">
      {/* Company header */}
      <div className="border-b border-gray-200 pb-4 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold uppercase">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
            <p className="text-sm text-gray-600">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
          </div>
          <div>
            <p className="text-sm"><strong>Data:</strong> {formattedDate}</p>
          </div>
        </div>
      </div>
      
      {/* Customer Information */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <span className="font-bold">Nome:</span> {receipt.client_name || '-'}
        </div>
        <div>
          <span className="font-bold">Telefone:</span> {receipt.client_phone || '-'}
        </div>
        <div>
          <span className="font-bold">Endereço:</span> {receipt.client_address || '-'}
        </div>
        <div>
          <span className="font-bold">Observações:</span> {receipt.observation || '-'}
        </div>
      </div>
      
      {/* Table of items */}
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border border-gray-200 text-center">Qtd.</th>
            <th className="p-2 border border-gray-200 text-center">Unid.</th>
            <th className="p-2 border border-gray-200 text-left">Produto</th>
            <th className="p-2 border border-gray-200 text-right">Valor Unitário</th>
            <th className="p-2 border border-gray-200 text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {receipt.items && receipt.items.length > 0 ? (
            receipt.items.map((item, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="p-2 border border-gray-200 text-center">{item.quantity}</td>
                <td className="p-2 border border-gray-200 text-center">{getProductUnit(item.product_id)}</td>
                <td className="p-2 border border-gray-200">
                  {getProductName(item.product_id)}
                  {item.observation && (
                    <div className="text-sm text-gray-500 italic mt-1">
                      {item.observation}
                    </div>
                  )}
                </td>
                <td className="p-2 border border-gray-200 text-right">{formatCurrency(item.unit_price)}</td>
                <td className="p-2 border border-gray-200 text-right font-medium">{formatCurrency(item.subtotal)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="p-3 text-center text-gray-500 border border-gray-200">
                Nenhum item no recibo
              </td>
            </tr>
          )}
        </tbody>
        <tfoot>
          {/* Show discount rows if discount exists */}
          {hasDiscount && (
            <>
              <tr>
                <td colSpan={4} className="p-2 text-right font-medium border border-gray-200">
                  Subtotal:
                </td>
                <td className="p-2 text-right border border-gray-200 bg-gray-50">
                  {formatCurrency(subtotal)}
                </td>
              </tr>
              <tr>
                <td colSpan={4} className="p-2 text-right font-medium border border-gray-200">
                  Desconto:
                </td>
                <td className="p-2 text-right border border-gray-200 bg-gray-50">
                  {formatCurrency(receipt.discount)}
                </td>
              </tr>
            </>
          )}
          <tr>
            <td colSpan={4} className="p-2 text-right font-bold border border-gray-200">
              Total:
            </td>
            <td className="p-2 text-right font-bold border border-gray-200 bg-gray-50">
              {formatCurrency(finalTotal)}
            </td>
          </tr>
        </tfoot>
      </table>

      <div className="text-right font-bold text-lg mt-4">
        Total: {formatCurrency(finalTotal)}
      </div>
      
      {/* Footer with print date */}
      <div className="mt-8 pt-4 text-xs text-gray-500 text-center">
        Documento impresso em {format(new Date(), "dd/MM/yyyy 'às' HH:mm")}
      </div>
    </div>
  );
};

export default PrintableReceiptContent;

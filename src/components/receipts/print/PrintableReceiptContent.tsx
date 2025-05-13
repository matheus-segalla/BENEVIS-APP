
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/types/receipts";
import { useData } from "@/context/DataContext";
import ReceiptCompanyHeader from "../ReceiptCompanyHeader";

type PrintableReceiptContentProps = {
  receipt: Receipt;
};

const PrintableReceiptContent: React.FC<PrintableReceiptContentProps> = ({ receipt }) => {
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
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
    <div className="print-content p-6 max-w-4xl mx-auto">
      {/* Company header with the new component */}
      <ReceiptCompanyHeader formattedDate={formattedDate} />
      
      {/* Informações do cliente */}
      {(receipt.client_name || receipt.client_phone || receipt.client_address) && (
        <div className="customer-info grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 pb-4 border-b border-receipt-100">
          {receipt.client_name && (
            <div>
              <strong className="text-receipt-700 font-medium">Cliente:</strong> {receipt.client_name}
            </div>
          )}
          
          {receipt.client_phone && (
            <div>
              <strong className="text-receipt-700 font-medium">Telefone:</strong> {receipt.client_phone}
            </div>
          )}
          
          {receipt.client_address && (
            <div className="address col-span-2">
              <strong className="text-receipt-700 font-medium">Endereço:</strong> {receipt.client_address}
            </div>
          )}
        </div>
      )}

      {/* Tabela de itens */}
      <table className="w-full border-collapse receipt-items">
        <thead>
          <tr>
            <th className="text-left p-2 bg-receipt-50 text-receipt-800">Item</th>
            <th className="text-center p-2 bg-receipt-50 text-receipt-800">Qtd</th>
            <th className="text-right p-2 bg-receipt-50 text-receipt-800">Preço Unit.</th>
            <th className="text-right p-2 bg-receipt-50 text-receipt-800">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {receipt.items && receipt.items.length > 0 ? (
            receipt.items.map((item, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-receipt-50/30'}>
                <td className="p-2 border border-receipt-100">
                  <div>
                    {getProductName(item.product_id)}
                    {item.observation && (
                      <div className="text-sm text-receipt-600 italic mt-1">
                        {item.observation}
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-2 border border-receipt-100 text-center">{item.quantity}</td>
                <td className="p-2 border border-receipt-100 text-right">{formatCurrency(item.unit_price)}</td>
                <td className="p-2 border border-receipt-100 text-right font-medium">{formatCurrency(item.subtotal)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="p-3 text-center text-receipt-600 border border-receipt-100">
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
                <td colSpan={3} className="p-2 text-right text-receipt-700 border border-receipt-100">
                  Subtotal:
                </td>
                <td className="p-2 text-right border border-receipt-100 bg-receipt-50/50">
                  {formatCurrency(subtotal)}
                </td>
              </tr>
              <tr>
                <td colSpan={3} className="p-2 text-right text-receipt-700 border border-receipt-100">
                  Desconto:
                </td>
                <td className="p-2 text-right border border-receipt-100 bg-receipt-50/50">
                  {formatCurrency(receipt.discount)}
                </td>
              </tr>
            </>
          )}
          <tr>
            <td colSpan={3} className="p-2 text-right font-bold border border-receipt-100">
              Total:
            </td>
            <td className="p-2 text-right font-bold border border-receipt-100 bg-receipt-50 receipt-total">
              {formatCurrency(finalTotal)}
            </td>
          </tr>
        </tfoot>
      </table>

      {/* Observações */}
      {receipt.observation && (
        <div className="mt-6 p-3 bg-receipt-50/50 border border-receipt-100 rounded">
          <h3 className="font-medium text-receipt-800 mb-1">Observações:</h3>
          <p className="text-receipt-700">{receipt.observation}</p>
        </div>
      )}

      {/* Assinatura */}
      <div className="mt-12 pt-6 border-t border-receipt-200">
        <div className="w-64 mx-auto receipt-signature">
          <div className="border-b border-receipt-900 pt-8"></div>
          <p className="text-center mt-2 text-receipt-800">Assinatura</p>
        </div>
      </div>
      
      {/* Rodapé com data de impressão */}
      <div className="mt-8 pt-4 text-xs text-receipt-500 text-center">
        Documento impresso em {format(new Date(), "dd/MM/yyyy 'às' HH:mm")}
      </div>
    </div>
  );
};

export default PrintableReceiptContent;

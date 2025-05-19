
import React from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/types/receipts";
import { useData } from "@/context/DataContext";
import ReceiptCompanyHeader from "../ReceiptCompanyHeader";
import ReceiptCustomerSection from "../ReceiptCustomerSection";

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
    <div className="print-content p-2">
      {/* Company header using the shared component */}
      <ReceiptCompanyHeader formattedDate={formattedDate} />
      
      {/* Customer Information - more compact now */}
      <ReceiptCustomerSection receipt={receipt} />
      
      {/* Table of items - more compact with reduced padding */}
      <table className="w-full border-collapse mb-4">
        <thead>
          <tr>
            <th className="border border-gray-300 py-0.5 px-1 text-left bg-gray-100 text-xs">QTD.</th>
            <th className="border border-gray-300 py-0.5 px-1 text-left bg-gray-100 text-xs">UNID.</th>
            <th className="border border-gray-300 py-0.5 px-1 text-left bg-gray-100 text-xs">PRODUTO</th>
            <th className="border border-gray-300 py-0.5 px-1 text-right bg-gray-100 text-xs">VALOR UNIT.</th>
            <th className="border border-gray-300 py-0.5 px-1 text-right bg-gray-100 text-xs">SUBTOTAL</th>
          </tr>
        </thead>
        <tbody className="text-xs">
          {receipt.items && receipt.items.length > 0 ? (
            receipt.items.map((item, index) => (
              <tr key={index}>
                <td className="border border-gray-300 py-0.5 px-1">{item.quantity}</td>
                <td className="border border-gray-300 py-0.5 px-1">{getProductUnit(item.product_id)}</td>
                <td className="border border-gray-300 py-0.5 px-1">
                  {getProductName(item.product_id)}
                </td>
                <td className="border border-gray-300 py-0.5 px-1 text-right">{formatCurrency(item.unit_price)}</td>
                <td className="border border-gray-300 py-0.5 px-1 text-right">{formatCurrency(item.subtotal)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="border border-gray-300 py-0.5 px-1 text-center">
                Nenhum item no recibo
              </td>
            </tr>
          )}
          <tr>
            <td colSpan={4} className="border border-gray-300 py-0.5 px-1 text-right font-bold">Total</td>
            <td className="border border-gray-300 py-0.5 px-1 text-right font-bold">{formatCurrency(subtotal)}</td>
          </tr>
          {hasDiscount && (
            <tr>
              <td colSpan={4} className="border border-gray-300 py-0.5 px-1 text-right font-bold">Desconto</td>
              <td className="border border-gray-300 py-0.5 px-1 text-right font-bold">{formatCurrency(receipt.discount)}</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Total display - Reduced margin */}
      <div className="text-right font-bold text-base mt-2">
        Total: {formatCurrency(finalTotal)}
      </div>
      
      {/* Footer with print date - smaller and more compact */}
      <div className="mt-6 pt-2 text-xs text-gray-500 text-center">
        Documento impresso em {format(new Date(), "dd/MM/yyyy 'às' HH:mm")}
      </div>
    </div>
  );
};

export default PrintableReceiptContent;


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

  const formattedDate = format(
    receipt.receipt_date instanceof Date ? receipt.receipt_date : 
    receipt.receipt_date ? new Date(receipt.receipt_date) : new Date(),
    'dd/MM/yyyy'
  );

  // Calculate subtotal and check if discount exists
  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  // Format seller name for display
  const formatSellerName = (seller: string) => {
    return seller.charAt(0).toUpperCase() + seller.slice(1);
  };

  console.log("PrintableReceiptContent - Rendering receipt for printing:", receipt.id, "with seller:", receipt.seller);

  return (
    <div className="print-content" data-testid="printable-receipt">
      {/* Company Header - using same layout as orders */}
      <div className="company-header flex justify-between items-center border-b border-gray-200 pb-4 mb-6">
        <div>
          <h1 className="text-xl font-bold uppercase">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
          <p className="text-sm text-gray-600">Rua João Alves de Godoi, nº44 • Tel: (11) 4018-4677</p>
        </div>
        <div>
          <p className="text-sm"><strong>Data:</strong> {formattedDate}</p>
          {receipt.seller && (
            <p className="text-sm"><strong>Vendedor:</strong> {formatSellerName(receipt.seller)}</p>
          )}
        </div>
      </div>

      {/* Customer Information */}
      <div className="customer-info grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-4">
        <div>
          <p><strong>Nome:</strong> {receipt.client_name || "Não informado"}</p>
          <p><strong>Endereço:</strong> {receipt.client_address || "Não informado"}</p>
        </div>
        <div>
          <p><strong>Telefone:</strong> {receipt.client_phone || "Não informado"}</p>
          {receipt.observation && (
            <p><strong>Observações:</strong> {receipt.observation}</p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <table>
        <thead>
          <tr>
            <th className="text-center">QTD.</th>
            <th className="text-center">UNID.</th>
            <th>PRODUTO</th>
            <th className="text-right">VALOR UNIT.</th>
            <th className="text-right">SUBTOTAL</th>
          </tr>
        </thead>
        <tbody>
          {receipt.items && receipt.items.length > 0 ? (
            receipt.items.map((item, index) => (
              <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                <td className="text-center">{item.quantity}</td>
                <td className="text-center">{getProductUnit(item.product_id)}</td>
                <td>
                  {getProductName(item.product_id)}
                  {item.observation && (
                    <div className="text-sm text-gray-500">{item.observation}</div>
                  )}
                </td>
                <td className="text-right">{formatCurrency(item.unit_price)}</td>
                <td className="text-right">{formatCurrency(item.subtotal)}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="text-center">Nenhum item no recibo</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Financial Summary */}
      <div className="total-section">
        <div className="subtotal">
          <strong>Subtotal:</strong> {formatCurrency(subtotal)}
        </div>
        <div className="discount">
          <strong>Desconto:</strong> {formatCurrency(receipt.discount || 0)}
        </div>
        <div className="final-total">
          <strong>Total:</strong> {formatCurrency(finalTotal)}
        </div>
      </div>

      {/* Observation if exists */}
      {receipt.observation && (
        <div className="observation">
          <strong>Observação:</strong> {receipt.observation}
        </div>
      )}
      
      {/* Signature area */}
      <div className="signature-area">
        <div className="signature-line">
          <hr />
          <p>Assinatura do Cliente</p>
        </div>
      </div>
    </div>
  );
};

export default PrintableReceiptContent;

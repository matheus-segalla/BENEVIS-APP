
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
  const sellerName = receipt.seller ? {
    'matheus': 'Matheus',
    'marcos': 'Marcos',
    'vinicius': 'Vinícius',
    'alexandre': 'Alexandre'
  }[receipt.seller] || receipt.seller : 'Não informado';

  console.log("PrintableReceiptContent - Rendering receipt for printing:", receipt.id);

  return (
    <div className="print-content" data-testid="printable-receipt">
      {/* Company Header */}
      <div className="company-header">
        <h1>DEPÓSITO BIG HOUSE</h1>
        <p>Materiais para Construção</p>
        <p>Rua Projetada, s/n - Centro - Maurilândia - PE</p>
        <p>Contato: (87) 99999-9999</p>
        <p>Data: {formattedDate}</p>
      </div>

      {/* Customer Information */}
      <div className="customer-info">
        <div><strong>Cliente:</strong> {receipt.client_name || "Cliente não informado"}</div>
        <div><strong>Telefone:</strong> {receipt.client_phone || "Não informado"}</div>
        <div><strong>Endereço:</strong> {receipt.client_address || "Não informado"}</div>
        <div><strong>Vendedor:</strong> {sellerName}</div>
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

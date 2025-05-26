
import React from "react";
import { format } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import ReceiptCompanyHeader from "./ReceiptCompanyHeader";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";

interface ReceiptDetailsProps {
  receipt: Receipt;
  onClose: () => void;
  printRef?: React.RefObject<HTMLDivElement>;
}

const ReceiptDetails: React.FC<ReceiptDetailsProps> = ({ receipt, onClose, printRef }) => {
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit : "un";
  };

  const formattedDate = format(
    receipt.receipt_date instanceof Date ? receipt.receipt_date :
      receipt.receipt_date ? new Date(receipt.receipt_date) : new Date(),
    'dd/MM/yyyy'
  );

  // Calculate totals
  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div ref={printRef} className="bg-white text-black">
          <ReceiptCompanyHeader 
            formattedDate={formattedDate} 
            seller={receipt.seller}
          />
          
          {/* Customer Info - Now using ReceiptCustomerSection for consistency */}
          {(receipt.client_name || receipt.client_phone || receipt.client_address) && (
            <div className="customer-info mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p><strong>Nome:</strong> {receipt.client_name || 'Não informado'}</p>
                </div>
                <div>
                  <p><strong>Telefone:</strong> {receipt.client_phone || 'Não informado'}</p>
                </div>
                <div>
                  <p><strong>Endereço:</strong> {receipt.client_address || 'Não informado'}</p>
                </div>
                <div>
                  <p><strong>Observações:</strong> {receipt.observation || 'Não informado'}</p>
                </div>
              </div>
            </div>
          )}

          {/* Items Table */}
          {receipt.items && receipt.items.length > 0 && (
            <div className="items-table mb-6">
              <h3 className="font-bold mb-2">Itens do Recibo:</h3>
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-300 px-2 py-1 text-left">Produto</th>
                    <th className="border border-gray-300 px-2 py-1 text-center">Qtd</th>
                    <th className="border border-gray-300 px-2 py-1 text-center">Unidade</th>
                    <th className="border border-gray-300 px-2 py-1 text-right">Preço Unit.</th>
                    <th className="border border-gray-300 px-2 py-1 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {receipt.items.map((item, index) => (
                    <tr key={index}>
                      <td className="border border-gray-300 px-2 py-1">{getProductName(item.product_id)}</td>
                      <td className="border border-gray-300 px-2 py-1 text-center">{item.quantity}</td>
                      <td className="border border-gray-300 px-2 py-1 text-center">{getProductUnit(item.product_id)}</td>
                      <td className="border border-gray-300 px-2 py-1 text-right">{formatCurrency(item.unit_price)}</td>
                      <td className="border border-gray-300 px-2 py-1 text-right">{formatCurrency(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Financial Summary */}
          <div className="total-section text-right">
            {hasDiscount ? (
              <>
                <div className="subtotal text-gray-600 mb-1">
                  Subtotal: {formatCurrency(subtotal)}
                </div>
                <div className="discount text-gray-600 mb-1">
                  Desconto: {formatCurrency(receipt.discount)}
                </div>
                <div className="final-total font-bold text-lg">
                  Total: {formatCurrency(finalTotal)}
                </div>
              </>
            ) : (
              <div className="final-total font-bold text-lg">
                Total: {formatCurrency(finalTotal)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="flex-shrink-0 border-t bg-white p-4">
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => {}} className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Baixar PDF
          </Button>
          <Button variant="outline" onClick={() => {}} className="flex items-center gap-2">
            <Printer className="h-4 w-4" />
            Imprimir
          </Button>
          <Button variant="default" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptDetails;

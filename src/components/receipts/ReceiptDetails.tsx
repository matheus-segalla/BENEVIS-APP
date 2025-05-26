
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
  const { products, customers } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit : "un";
  };

  const customer = customers.find(c => c.id === receipt.customer_id);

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
      <div className="flex-1 overflow-y-auto">
        <div ref={printRef} className="bg-white text-black">
          <ReceiptCompanyHeader receiptDate={formattedDate} />
          
          {/* Customer Info */}
          {customer && (
            <div className="customer-info mb-6">
              <h3 className="font-bold mb-2">Cliente:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p><strong>Nome:</strong> {customer.name}</p>
                  <p><strong>Telefone:</strong> {customer.phone || 'Não informado'}</p>
                </div>
                <div>
                  <p><strong>Email:</strong> {customer.email || 'Não informado'}</p>
                  <p><strong>Endereço:</strong> {customer.address || 'Não informado'}</p>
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
      <div className="flex-shrink-0 border-t bg-white p-6">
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


import React from "react";
import { format } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import ReceiptCompanyHeader from "./ReceiptCompanyHeader";
import ReceiptCustomerSection from "./ReceiptCustomerSection";
import ReceiptFooter from "./ReceiptFooter";
import ReadOnlyItemsTable from "@/components/shared/ReadOnlyItemsTable";
import BaseModalFooter from "@/components/shared/BaseModalFooter";
import { Button } from "@/components/ui/button";
import { Printer, FileDown, X } from "lucide-react";

interface ReceiptDetailsProps {
  receipt: Receipt;
  onClose: () => void;
  printRef?: React.RefObject<HTMLDivElement>;
  onPrint?: () => void;
  onDownloadPDF?: () => void;
}

const ReceiptDetails: React.FC<ReceiptDetailsProps> = ({ 
  receipt, 
  onClose, 
  printRef,
  onPrint,
  onDownloadPDF 
}) => {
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
    receipt.created_at ? new Date(receipt.created_at) : new Date(),
    'dd/MM/yyyy'
  );

  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  return (
    <>
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Conteúdo formatado para impressão */}
        <div ref={printRef} className="bg-white text-black">
          <ReceiptCompanyHeader formattedDate={formattedDate} />
          
          <ReceiptCustomerSection receipt={receipt} />

          {/* Lista de itens */}
          <div>
            <ReadOnlyItemsTable
              items={receipt.items}
              getProductName={getProductName}
              getProductUnit={getProductUnit}
              className="receipt-theme"
            />
          </div>

          {/* Total */}
          <div className="total text-right text-lg space-y-1 mt-4">
            {hasDiscount && (
              <>
                <div className="text-gray-500 font-normal text-sm">
                  Subtotal: {formatCurrency(subtotal)}
                </div>
                <div className="text-gray-500 font-normal text-sm">
                  Desconto: {formatCurrency(receipt.discount)}
                </div>
              </>
            )}
            <div className="font-bold">
              Total: {formatCurrency(finalTotal)}
            </div>
          </div>

          {/* Footer section for observations */}
          {receipt.observation && (
            <div className="mt-6 p-4 border-t">
              <h3 className="font-semibold mb-2">Observações:</h3>
              <p className="text-sm text-gray-600">{receipt.observation}</p>
            </div>
          )}
        </div>
      </div>

      {/* Footer with receipt theme */}
      <BaseModalFooter theme="receipt" className="rounded-b-lg">
        <div className="flex justify-between items-center w-full">
          <Button 
            variant="outline" 
            onClick={onClose}
            className="border-receipt-200 text-receipt-700 hover:bg-receipt-50"
          >
            <X className="h-4 w-4 mr-2" />
            Fechar
          </Button>
          
          <div className="flex gap-2">
            {onDownloadPDF && (
              <Button 
                variant="receipt" 
                onClick={onDownloadPDF}
                className="text-white"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Baixar PDF
              </Button>
            )}
            
            {onPrint && (
              <Button 
                variant="outline" 
                onClick={onPrint}
                className="border-receipt-200 text-receipt-700 hover:bg-receipt-50"
              >
                <Printer className="h-4 w-4 mr-2" />
                Imprimir
              </Button>
            )}
          </div>
        </div>
      </BaseModalFooter>
    </>
  );
};

export default ReceiptDetails;

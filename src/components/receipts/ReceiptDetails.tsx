
import React from "react";
import { format } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import ReceiptCompanyHeader from "./ReceiptCompanyHeader";
import ReceiptCustomerSection from "./ReceiptCustomerSection";
import { Card } from "@/components/ui/card";
import ReadOnlyItemsTable from "@/components/shared/ReadOnlyItemsTable";
import BaseModalFooter from "@/components/shared/BaseModalFooter";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";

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
    receipt.receipt_date instanceof Date ? receipt.receipt_date :
      receipt.receipt_date ? new Date(receipt.receipt_date) : new Date(),
    'dd/MM/yyyy'
  );

  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  return (
    <>
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div ref={printRef} className="bg-white text-black">
          <ReceiptCompanyHeader formattedDate={formattedDate} />
          <ReceiptCustomerSection 
            clientName={receipt.client_name}
            clientPhone={receipt.client_phone}
            clientAddress={receipt.client_address}
            observation={receipt.observation}
            seller={receipt.seller}
          />

          {/* Lista de itens */}
          <Card className="mb-4 border-receipt-200">
            <ReadOnlyItemsTable
              items={receipt.items || []}
              getProductName={getProductName}
              getProductUnit={getProductUnit}
            />
          </Card>

          {/* Total */}
          <Card className="border-receipt-200 bg-gradient-to-r from-slate-50 to-receipt-50/70">
            <div className="p-4 text-right">
              {hasDiscount && (
                <>
                  <div className="text-receipt-600 text-sm mb-1">
                    Subtotal: {formatCurrency(subtotal)}
                  </div>
                  <div className="text-receipt-600 text-sm mb-1">
                    Desconto: {formatCurrency(receipt.discount)}
                  </div>
                </>
              )}
              <div className="text-lg font-bold text-receipt-900">
                Total: {formatCurrency(finalTotal)}
              </div>
              <div className="text-sm text-receipt-600 mt-2">
                Recibo #{receipt.id.substring(0, 8)} - {formattedDate}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Footer with receipt theme */}
      <BaseModalFooter theme="receipt">
        <div className="flex justify-end space-x-2 w-full">
          {onDownloadPDF && (
            <Button 
              variant="outline" 
              onClick={onDownloadPDF} 
              className="flex items-center gap-2 hover:bg-receipt-100 border-receipt-200 text-receipt-700 transition-colors duration-200"
            >
              <FileText className="h-4 w-4" />
              Baixar PDF
            </Button>
          )}
          {onPrint && (
            <Button 
              variant="outline" 
              onClick={onPrint} 
              className="flex items-center gap-2 hover:bg-receipt-100 border-receipt-200 text-receipt-700 transition-colors duration-200"
            >
              <Printer className="h-4 w-4" />
              Imprimir
            </Button>
          )}
          <Button 
            variant="default" 
            onClick={onClose}
            className="bg-receipt-600 hover:bg-receipt-700 transition-colors duration-200"
          >
            Fechar
          </Button>
        </div>
      </BaseModalFooter>
    </>
  );
};

export default ReceiptDetails;

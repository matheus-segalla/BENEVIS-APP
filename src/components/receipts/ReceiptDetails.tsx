
import React from "react";
import { format } from "date-fns";
import { Receipt } from "@/types/receipts";
import { formatCurrency } from "@/lib/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useData } from "@/context/DataContext";
import PrintableReceiptContent from "./print/PrintableReceiptContent";
import ReceiptCompanyHeader from "./ReceiptCompanyHeader";
import ReceiptCustomerSection from "./ReceiptCustomerSection";

type ReceiptDetailsProps = {
  receipt: Receipt;
  onClose: () => void;
  printRef?: React.RefObject<HTMLDivElement>;
};

const ReceiptDetails = ({ receipt, onClose, printRef }: ReceiptDetailsProps) => {
  const { products } = useData();
  const internalPrintRef = React.useRef<HTMLDivElement>(null);
  
  // Use the provided printRef or the internal one
  const effectiveRef = printRef || internalPrintRef;

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit || "un" : "un";
  };

  const formatDate = (date: Date | string) => {
    const dateObj = date instanceof Date ? date : new Date(date);
    return format(dateObj, "dd/MM/yyyy");
  };

  const formattedDate = formatDate(receipt.receipt_date);

  // Calculate subtotal and check if discount exists - unified logic
  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  console.log("ReceiptDetails - Rendering receipt:", receipt.id);
  console.log("Has valid printRef:", !!printRef, "Using effectiveRef:", !!effectiveRef.current);

  return (
    <div className="space-y-4">
      {/* Company Header with date on right */}
      <ReceiptCompanyHeader formattedDate={formattedDate} />

      {/* Receipt Customer Info */}
      <ReceiptCustomerSection receipt={receipt} />

      {/* Items Table */}
      <div className="border rounded-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16 bg-gray-100">QTD.</TableHead>
              <TableHead className="w-24 bg-gray-100">UNID.</TableHead>
              <TableHead className="bg-gray-100">PRODUTO</TableHead>
              <TableHead className="text-right bg-gray-100">VALOR UNITÁRIO</TableHead>
              <TableHead className="text-right bg-gray-100">SUBTOTAL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receipt.items && receipt.items.length > 0 ? (
              receipt.items.map((item, index) => (
                <TableRow key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <TableCell className="text-center">{item.quantity}</TableCell>
                  <TableCell className="text-center">{getProductUnit(item.product_id)}</TableCell>
                  <TableCell>
                    <div>
                      <div>{getProductName(item.product_id)}</div>
                      {item.observation && (
                        <div className="text-sm text-muted-foreground">{item.observation}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.subtotal)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-4">
                  Nenhum item no recibo
                </TableCell>
              </TableRow>
            )}
            
            <TableRow>
              <TableCell colSpan={4} className="text-right font-medium">
                Subtotal:
              </TableCell>
              <TableCell className="text-right font-medium bg-gray-50">
                {formatCurrency(subtotal)}
              </TableCell>
            </TableRow>
            
            {/* Always show discount row, even if zero */}
            <TableRow>
              <TableCell colSpan={4} className="text-right font-medium">
                Desconto:
              </TableCell>
              <TableCell className="text-right font-medium bg-gray-50">
                {formatCurrency(receipt.discount || 0)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      
      {/* Final Total */}
      <div className="text-right font-bold text-xl mt-6">
        Total: {formatCurrency(finalTotal)}
      </div>
      
      {/* Printable content (hidden but accessible for print) */}
      <div className="hidden">
        <div ref={effectiveRef}>
          <PrintableReceiptContent receipt={receipt} />
        </div>
      </div>
    </div>
  );
};

export default ReceiptDetails;

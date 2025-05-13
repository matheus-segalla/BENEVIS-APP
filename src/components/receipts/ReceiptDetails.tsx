
import React from "react";
import { format } from "date-fns";
import { Receipt } from "@/types/receipts";
import { formatCurrency } from "@/lib/format";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useData } from "@/context/DataContext";
import PrintableReceiptContent from "./print/PrintableReceiptContent";
import ReceiptCompanyHeader from "./ReceiptCompanyHeader";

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

  const formatDate = (date: Date) => {
    return format(date, "dd/MM/yyyy");
  };

  const formattedDate = formatDate(receipt.receipt_date);

  // Calculate subtotal and check if discount exists
  const subtotal = receipt.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!receipt.discount && receipt.discount > 0;
  const finalTotal = hasDiscount ? subtotal - receipt.discount : receipt.total;

  return (
    <div className="space-y-6">
      {/* Company Header */}
      <ReceiptCompanyHeader formattedDate={formattedDate} />

      {/* Receipt Info */}
      <div className="bg-receipt-50/50 border border-receipt-100 rounded-md p-4 space-y-2">
        {receipt.client_name && (
          <p>
            <span className="font-medium">Cliente:</span> {receipt.client_name}
          </p>
        )}
        
        {receipt.client_phone && (
          <p>
            <span className="font-medium">Telefone:</span> {receipt.client_phone}
          </p>
        )}
        
        {receipt.client_address && (
          <p>
            <span className="font-medium">Endereço:</span> {receipt.client_address}
          </p>
        )}
        
        {receipt.observation && (
          <p>
            <span className="font-medium">Observações:</span> {receipt.observation}
          </p>
        )}
      </div>

      {/* Items Table */}
      <div className="border rounded-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="bg-receipt-500 text-white">Produto</TableHead>
              <TableHead className="text-right bg-receipt-500 text-white">Qtd</TableHead>
              <TableHead className="text-right bg-receipt-500 text-white">Preço</TableHead>
              <TableHead className="text-right bg-receipt-500 text-white">Subtotal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receipt.items && receipt.items.length > 0 ? (
              receipt.items.map((item, index) => (
                <TableRow key={index} className={index % 2 === 0 ? "bg-white" : "bg-receipt-50/30"}>
                  <TableCell>
                    <div>
                      <div>{getProductName(item.product_id)}</div>
                      {item.observation && (
                        <div className="text-sm text-muted-foreground">{item.observation}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(item.subtotal)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-4">
                  Nenhum item no recibo
                </TableCell>
              </TableRow>
            )}
            {/* Show discount and original subtotal if discount exists */}
            {hasDiscount && (
              <>
                <TableRow>
                  <TableCell colSpan={3} className="text-right font-medium text-receipt-600">
                    Subtotal:
                  </TableCell>
                  <TableCell className="text-right font-medium bg-receipt-50/50">
                    {formatCurrency(subtotal)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell colSpan={3} className="text-right font-medium text-receipt-600">
                    Desconto:
                  </TableCell>
                  <TableCell className="text-right font-medium bg-receipt-50/50 text-receipt-700">
                    {formatCurrency(receipt.discount)}
                  </TableCell>
                </TableRow>
              </>
            )}
            <TableRow>
              <TableCell colSpan={3} className="text-right font-medium">
                Total:
              </TableCell>
              <TableCell className="text-right font-bold bg-receipt-50">
                {formatCurrency(finalTotal)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      
      {/* Printable content (hidden) */}
      <div className="hidden">
        <div ref={effectiveRef}>
          <PrintableReceiptContent receipt={receipt} />
        </div>
      </div>
    </div>
  );
};

export default ReceiptDetails;


import React, { useRef } from "react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { useData } from "@/context/DataContext";
import { Button } from "@/components/ui/button";
import { Receipt } from "@/types/receipts";
import { FileText, Printer } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type ReceiptDetailsProps = {
  receipt: Receipt;
  onClose: () => void;
};

const ReceiptDetails: React.FC<ReceiptDetailsProps> = ({ receipt, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.unit : "un";
  };

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Recibo</title>');
        printWindow.document.write('<link rel="stylesheet" href="/src/styles/print.css">');
        printWindow.document.write('</head><body>');
        printWindow.document.write(printRef.current.innerHTML);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          // Close the print window/tab after printing
          printWindow.close();
        }, 500);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Printable Content */}
      <div ref={printRef} className="p-6 bg-white rounded-md shadow-sm text-black">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-center">RECIBO</h2>
          <p className="text-center text-gray-600">
            Data: {format(receipt.receipt_date, 'dd/MM/yyyy')}
          </p>
          <p className="text-center text-gray-600">
            Nº {receipt.id.substring(0, 8)}
          </p>
        </div>
        
        {/* Client Information */}
        {(receipt.client_name || receipt.client_phone || receipt.client_address) && (
          <div className="mb-6 border-b pb-4">
            <h3 className="font-bold mb-2">Dados do Cliente:</h3>
            {receipt.client_name && <p><strong>Nome:</strong> {receipt.client_name}</p>}
            {receipt.client_phone && <p><strong>Telefone:</strong> {receipt.client_phone}</p>}
            {receipt.client_address && <p><strong>Endereço:</strong> {receipt.client_address}</p>}
          </div>
        )}
        
        {/* Items */}
        <div className="mb-6">
          <h3 className="font-bold mb-2">Itens:</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Qtd</TableHead>
                <TableHead>Un</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead className="text-right">Valor Un</TableHead>
                <TableHead className="text-right">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {receipt.items && receipt.items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>{getProductUnit(item.product_id)}</TableCell>
                  <TableCell>
                    <div>
                      {getProductName(item.product_id)}
                      {item.observation && (
                        <div className="text-sm text-gray-500 italic mt-1">
                          Obs: {item.observation}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.subtotal)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {/* Observation */}
        {receipt.observation && (
          <div className="mb-6">
            <h3 className="font-bold mb-2">Observações:</h3>
            <p className="text-gray-700">{receipt.observation}</p>
          </div>
        )}
        
        {/* Total */}
        <div className="text-right text-xl font-bold">
          Total: {formatCurrency(receipt.total)}
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handlePrint} className="flex items-center gap-2">
            <Printer className="h-4 w-4" />
            <span>Imprimir</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptDetails;


import React from "react";
import { format } from "date-fns";
import { Receipt } from "@/types/receipts";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Printer, X } from "lucide-react";
import { useData } from "@/context/DataContext";

type ReceiptDetailsProps = {
  receipt: Receipt;
  onClose: () => void;
};

const ReceiptDetails = ({ receipt, onClose }: ReceiptDetailsProps) => {
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const formatDate = (date: Date) => {
    return format(date, "dd/MM/yyyy");
  };

  return (
    <div className="space-y-6">
      {/* Header with close button */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Detalhes do Recibo</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4 mr-1" />
            Fechar
          </Button>
          <Button variant="outline" size="sm">
            <Printer className="h-4 w-4 mr-1" />
            Imprimir
          </Button>
        </div>
      </div>

      {/* Receipt Info */}
      <div className="bg-background border rounded-md p-4 space-y-2">
        <p>
          <span className="font-medium">Data:</span>{" "}
          {formatDate(receipt.receipt_date)}
        </p>
        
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
              <TableHead>Produto</TableHead>
              <TableHead className="text-right">Qtd</TableHead>
              <TableHead className="text-right">Preço</TableHead>
              <TableHead className="text-right">Subtotal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receipt.items && receipt.items.length > 0 ? (
              receipt.items.map((item, index) => (
                <TableRow key={index}>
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
            <TableRow>
              <TableCell colSpan={3} className="text-right font-medium">
                Total:
              </TableCell>
              <TableCell className="text-right font-bold">
                {formatCurrency(receipt.total)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default ReceiptDetails;

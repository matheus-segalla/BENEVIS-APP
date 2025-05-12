
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { formatCurrency } from "@/lib/format";
import type { Receipt } from "@/types/receipts";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useData } from "@/context/DataContext";

type ViewReceiptDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  receipt?: Receipt;
};

const ViewReceiptDialog: React.FC<ViewReceiptDialogProps> = ({
  isOpen,
  setIsOpen,
  receipt,
}) => {
  const { products } = useData();

  if (!receipt) return null;

  const getProductName = (productId: string): string => {
    return products.find(p => p.id === productId)?.name || "Produto não encontrado";
  };

  const handlePrint = () => {
    // Implementar impressão de recibo
    window.print();
  };

  const handleDownloadPDF = () => {
    // Implementar download de recibo como PDF
    alert("Funcionalidade de download PDF a ser implementada");
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Visualizar Recibo</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-center">Recibo</h2>
            <p className="text-center text-gray-500">
              {format(new Date(receipt.receipt_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
            </p>
          </div>

          <Separator />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold">Informações do Cliente:</h3>
              <p>
                {receipt.client_name || (
                  <span className="text-gray-400 italic">Cliente não informado</span>
                )}
              </p>
              {receipt.client_phone && <p>Tel: {receipt.client_phone}</p>}
              {receipt.client_address && <p>Endereço: {receipt.client_address}</p>}
            </div>
            <div>
              <h3 className="font-semibold">Informações do Recibo:</h3>
              <p>Data: {format(new Date(receipt.receipt_date), "dd/MM/yyyy", { locale: ptBR })}</p>
              <p>Número: {receipt.id.substring(0, 8).toUpperCase()}</p>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-semibold mb-2">Itens do Recibo:</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead className="text-right">Qtd</TableHead>
                  <TableHead className="text-right">Valor Un.</TableHead>
                  <TableHead className="text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receipt.items && receipt.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {getProductName(item.product_id)}
                      {item.observation && (
                        <p className="text-xs text-muted-foreground italic">
                          Obs: {item.observation}
                        </p>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(item.unit_price)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(item.subtotal)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex justify-end mt-4">
              <div className="bg-muted p-4 rounded-md">
                <p className="text-lg font-bold flex justify-between">
                  <span>Total:</span>
                  <span>{formatCurrency(receipt.total)}</span>
                </p>
              </div>
            </div>
          </div>

          {receipt.observation && (
            <>
              <Separator />
              <div>
                <h3 className="font-semibold mb-1">Observações:</h3>
                <p className="text-gray-700 bg-gray-50 p-2 rounded">
                  {receipt.observation}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={handleDownloadPDF} className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Baixar PDF
          </Button>
          <Button variant="outline" onClick={handlePrint} className="flex items-center gap-2">
            <Printer className="h-4 w-4" />
            Imprimir
          </Button>
          <Button variant="default" onClick={() => setIsOpen(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewReceiptDialog;

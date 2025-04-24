
import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { Printer } from "lucide-react";
import { Order } from "@/types/models";
import { useReactToPrint, ReactToPrintOptions } from "react-to-print";

type OrderDetailsProps = {
  order: Order;
  onClose: () => void;
};

const OrderDetails = ({ order, onClose }: OrderDetailsProps) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    content: () => printRef.current as HTMLElement,
    documentTitle: `Pedido_${order.id}`,
    onPrintError: (error) => console.error('Print failed:', error)
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => handlePrint()} className="bg-construction-600 hover:bg-construction-700">
          <Printer className="w-4 h-4 mr-2" /> Imprimir Pedido
        </Button>
      </div>

      <div ref={printRef} className="p-6 bg-white">
        {/* Cabeçalho para impressão */}
        <div className="print-header mb-8">
          <h1 className="text-2xl font-bold text-center mb-2">BENEVIS MATERIAIS PARA CONSTRUÇÃO</h1>
          <hr className="my-4" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p><strong>Data:</strong> {order.date.toLocaleDateString('pt-BR')}</p>
              {order.customerName && (
                <p><strong>Cliente:</strong> {order.customerName}</p>
              )}
              {order.customerAddress && (
                <p><strong>Endereço:</strong> {order.customerAddress}</p>
              )}
            </div>
            <div>
              <p><strong>Pedido:</strong> #{order.id.substring(0, 8).toUpperCase()}</p>
              {order.customerPhone && (
                <p><strong>Telefone:</strong> {order.customerPhone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Tabela de Produtos */}
        <h2 className="text-xl font-bold mb-4">Produtos</h2>
        <Card>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Qtd</th>
                  <th className="text-left p-3">Un</th>
                  <th className="text-left p-3">Produto</th>
                  <th className="text-right p-3">Preço Unit.</th>
                  <th className="text-right p-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-3">{item.quantity}</td>
                    <td className="p-3">{item.unit}</td>
                    <td className="p-3">{item.productName}</td>
                    <td className="text-right p-3">{formatCurrency(item.unitPrice)}</td>
                    <td className="text-right p-3">
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
          <CardFooter className="flex justify-between py-4">
            <div className="font-bold text-lg">Total:</div>
            <div className="font-bold text-lg">{formatCurrency(order.total)}</div>
          </CardFooter>
        </Card>

        <div className="mt-6 print:mt-12">
          <div className="border-t border-dashed pt-8 mt-8 text-center">
            <p>Obrigado pela preferência!</p>
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-6 print:hidden">
        <Button variant="outline" onClick={onClose}>Fechar</Button>
      </div>
    </div>
  );
};

export default OrderDetails;

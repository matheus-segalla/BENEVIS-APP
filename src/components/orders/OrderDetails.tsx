
import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import html2pdf from "html2pdf.js";
import type { Order } from "@/types/orders";
import { useData } from "@/context/DataContext";
import { Printer, FileText } from "lucide-react";

interface OrderDetailsProps {
  order: Order;
  onClose: () => void;
}

const OrderDetails: React.FC<OrderDetailsProps> = ({ order, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };
  
  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;
  
      // Include print-specific CSS inline
      printWindow.document.write(`
        <html>
          <head>
            <title>Imprimir Pedido</title>
            <style>
              @page {
                size: A4;
                margin: 1cm;
              }
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
                margin: 0;
                color: black;
                background-color: white;
              }
              .content {
                width: 100%;
                max-width: 800px;
                margin: 0 auto;
              }
              .header {
                text-align: center;
                margin-bottom: 20px;
                border-bottom: 1px solid #ccc;
                padding-bottom: 10px;
              }
              .header h1 {
                margin: 0;
                font-size: 24px;
                text-transform: uppercase;
              }
              .header p {
                margin: 5px 0;
                font-size: 14px;
              }
              .customer-info {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 10px;
                margin-bottom: 20px;
                font-size: 14px;
              }
              .customer-info div {
                margin-bottom: 10px;
              }
              .customer-info strong {
                display: block;
                margin-bottom: 4px;
              }
              .address {
                grid-column: span 2;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
              }
              th, td {
                padding: 8px;
                border: 1px solid #ccc;
                text-align: left;
                font-size: 14px;
              }
              th {
                background-color: #f3f3f3;
                font-weight: bold;
              }
              .total {
                text-align: right;
                font-weight: bold;
                font-size: 16px;
                margin-top: 10px;
              }
            </style>
          </head>
          <body>
            <div class="content">
              ${printRef.current.innerHTML}
            </div>
          </body>
        </html>
      `);
  
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 300);
    }
  };

  const handleDownloadPDF = () => {
    if (printRef.current) {
      const opt = {
        margin: 10,
        filename: `pedido_${order.id}.pdf`,
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      };
      
      html2pdf().set(opt).from(printRef.current).save();
    }
  };

  return (
    <div className="space-y-6">
      {/* Conteúdo formatado para impressão */}
      <div ref={printRef} className="p-6 bg-white rounded-md shadow-sm text-black">
        {/* Cabeçalho da empresa */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold uppercase">Benevis Materiais para Construção</h1>
          <p className="text-sm">
            Rua João Alves de Godoi, nº44  -  Telefone: (11) 4018-4677  -  {
              order.order_date && typeof order.order_date === 'string'
                ? format(new Date(order.order_date), 'dd/MM/yyyy')
                : order.order_date instanceof Date
                ? format(order.order_date, 'dd/MM/yyyy')
                : 'Data desconhecida'
            }
          </p>
          <hr className="my-4 border-t" />
        </div>

        {/* Dados do cliente */}
        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
          <div className="flex flex-col">
            <p><strong>Nome:</strong></p>
            <p>{order.customer?.name || "Cliente não encontrado"}</p>
          </div>
          <div className="flex flex-col">
            <p><strong>Telefone:</strong></p>
            <p>{order.customer?.phone || "-"}</p>
          </div>
          <div className="flex flex-col col-span-2">
            <p><strong>Endereço:</strong></p>
            <p>{order.customer?.address || "-"}</p>
          </div>
        </div>

        {/* Lista de itens */}
        <div className="mb-4">
          {order.items && order.items.length > 0 ? (
            <table className="w-full mt-2 text-sm border">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="p-2 text-center">Quantidade</th>
                  <th className="p-2 text-left">Produto</th>
                  <th className="p-2 text-center">Preço Unitário</th>
                  <th className="p-2 text-center">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={index} className="border-b">
                    <td className="p-2 text-center">{item.quantity}</td>
                    <td className="p-2">{getProductName(item.product_id)}</td>
                    <td className="p-2 text-center">R$ {item.unit_price?.toFixed(2)}</td>
                    <td className="p-2 text-center">R$ {item.subtotal?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-muted-foreground">Nenhum item encontrado</p>
          )}
        </div>

        {/* Total */}
        <div className="text-right text-lg font-bold mt-4">
          Total: R$ {order.total?.toFixed(2)}
        </div>
      </div>

      {/* Botões de ação */}
      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={handleDownloadPDF} className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Baixar PDF
        </Button>
        <Button variant="outline" onClick={handlePrint} className="flex items-center gap-2">
          <Printer className="h-4 w-4" />
          Imprimir
        </Button>
        <Button variant="default" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </div>
  );
};

export default OrderDetails;

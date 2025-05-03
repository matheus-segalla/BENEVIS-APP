
import React from "react";
import { format } from "date-fns";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import type { Order } from "@/types/orders";

type OrdersTableRowProps = {
  order: Order;
  onViewOrder: (order: Order) => void;
  onEditOrder: (order: Order) => void;
  onDeleteOrder: (orderId: string) => void;
  isProcessingAction: boolean;
};

const OrdersTableRow: React.FC<OrdersTableRowProps> = ({
  order,
  onViewOrder,
  onEditOrder,
  onDeleteOrder,
  isProcessingAction
}) => {
  const formatDate = (dateValue: Date | string) => {
    if (dateValue instanceof Date) {
      return format(dateValue, 'dd/MM/yyyy');
    } else if (typeof dateValue === 'string') {
      return format(new Date(dateValue), 'dd/MM/yyyy');
    }
    return 'Data desconhecida';
  };

  const handlePrintOrder = () => {
    // Open the order details in a new window for printing
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Pedido ${order.id}</title>
            <link rel="stylesheet" href="/src/styles/print.css">
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              .header { text-align: center; margin-bottom: 20px; }
              .customer-info { margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; }
              th, td { padding: 8px; border: 1px solid #ddd; }
              th { background-color: #f3f3f3; }
              .total { text-align: right; font-weight: bold; margin-top: 20px; }
              @media print {
                button { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Detalhes do Pedido</h1>
              <p>Data: ${formatDate(order.order_date)}</p>
            </div>
            <div class="customer-info">
              <h3>Cliente</h3>
              <p>${order.customer?.name ?? "Cliente não encontrado"}</p>
              ${order.customer?.phone ? `<p>Telefone: ${order.customer.phone}</p>` : ''}
              ${order.customer?.address ? `<p>Endereço: ${order.customer.address}</p>` : ''}
            </div>
            <h3>Itens do Pedido</h3>
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Quantidade</th>
                  <th>Preço Unit.</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${(order.items || []).map(item => `
                  <tr>
                    <td>${item.product_id}</td>
                    <td>${item.quantity}</td>
                    <td>R$ ${Number(item.unit_price).toFixed(2)}</td>
                    <td>R$ ${Number(item.subtotal).toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3" style="text-align: right;"><strong>Total:</strong></td>
                  <td>R$ ${Number(order.total).toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
            <div style="text-align: center; margin-top: 30px;">
              <button onclick="window.print()">Imprimir</button>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
    }
  };

  return (
    <TableRow>
      <TableCell>
        {order.customer?.name ?? "Cliente não encontrado"}
      </TableCell>
      <TableCell>
        {order.order_date ? formatDate(order.order_date) : 'Data desconhecida'}
      </TableCell>
      <TableCell>R$ {Number(order.total).toFixed(2)}</TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 rounded-md border border-gray-200"
            onClick={() => onViewOrder(order)}
            disabled={isProcessingAction}
          >
            Visualizar
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 rounded-md border border-gray-200"
            onClick={handlePrintOrder}
            disabled={isProcessingAction}
          >
            <Printer className="w-4 h-4 mr-1" />
            Imprimir
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3 rounded-md border border-gray-200"
            onClick={() => onEditOrder(order)}
            disabled={isProcessingAction}
          >
            Editar
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="h-8 px-3 rounded-md"
            onClick={() => order.id && onDeleteOrder(order.id)}
            disabled={isProcessingAction}
          >
            Excluir
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

export default OrdersTableRow;

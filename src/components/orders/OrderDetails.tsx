
import React from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { Order } from "@/types/orders";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useData } from "@/context/DataContext";

interface OrderDetailsProps {
  order: Order;
  onClose: () => void;
}

const OrderDetails: React.FC<OrderDetailsProps> = ({ order, onClose }) => {
  const { products } = useData();

  // Get product name from product_id
  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  return (
    <div className="space-y-6">
      {/* Informações do cliente */}
      <div className="bg-gray-50 p-4 rounded-md">
        <h3 className="text-lg font-medium mb-2">Informações do Cliente</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Nome</p>
            <p className="font-medium">{order.customer?.name || "N/A"}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Telefone</p>
            <p className="font-medium">{order.customer?.phone || "N/A"}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Endereço</p>
            <p className="font-medium">{order.customer?.address || "N/A"}</p>
          </div>
        </div>
      </div>

      {/* Informações do pedido */}
      <div className="bg-gray-50 p-4 rounded-md">
        <h3 className="text-lg font-medium mb-2">Detalhes do Pedido</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Número do Pedido</p>
            <p className="font-medium">#{order.id?.substring(0, 8)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Data</p>
            <p className="font-medium">
              {order.order_date && typeof order.order_date === 'string'
                ? format(new Date(order.order_date), 'dd/MM/yyyy')
                : order.order_date instanceof Date
                  ? format(order.order_date, 'dd/MM/yyyy')
                  : 'Data desconhecida'}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Valor Total</p>
            <p className="font-medium text-lg">R$ {Number(order.total).toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Itens do pedido */}
      <div>
        <h3 className="text-lg font-medium mb-2">Itens do Pedido</h3>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produto</TableHead>
                <TableHead>Quantidade</TableHead>
                <TableHead>Preço Unitário</TableHead>
                <TableHead>Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items && order.items.length > 0 ? (
                order.items.map((item, index) => (
                  <TableRow key={item.id || `item-${index}`}>
                    <TableCell>{getProductName(item.product_id)}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>R$ {Number(item.unit_price).toFixed(2)}</TableCell>
                    <TableCell>R$ {Number(item.subtotal).toFixed(2)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                    Nenhum item encontrado para este pedido
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Botão de fechar */}
      <div className="flex justify-end">
        <Button onClick={onClose}>Fechar</Button>
      </div>
    </div>
  );
};

export default OrderDetails;

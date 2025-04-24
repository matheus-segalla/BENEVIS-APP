
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";

const OrdersList: React.FC = () => {
  const { orders } = useData();

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Cliente</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Itens</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                Nenhum pedido registrado
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{order.date.toLocaleDateString()}</TableCell>
                <TableCell>
                  {order.customerName || "Cliente não identificado"}
                  {order.customerId && (
                    <Badge className="ml-2 bg-construction-100 text-construction-800">
                      Cadastrado
                    </Badge>
                  )}
                </TableCell>
                <TableCell>{formatCurrency(order.total)}</TableCell>
                <TableCell>{order.items.length} itens</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm">
                    Detalhes
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default OrdersList;

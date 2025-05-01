
import React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { History } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "@/lib/format";

interface RecentOrdersProps {
  orders: any[];
}

const RecentOrders: React.FC<RecentOrdersProps> = ({ orders }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Pedidos Recentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.slice(0, 5).map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  {format(new Date(order.order_date), "dd/MM/yyyy", { locale: ptBR })}
                </TableCell>
                <TableCell>{order.customer?.name || "Cliente não especificado"}</TableCell>
                <TableCell>{formatCurrency(order.total)}</TableCell>
              </TableRow>
            ))}
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  Nenhum pedido registrado
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="mt-4 text-center">
          <Link to="/pedidos" className="text-sm text-primary hover:underline">
            Ver todos os pedidos
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentOrders;

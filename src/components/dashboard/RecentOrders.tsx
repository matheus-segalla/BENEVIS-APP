
import React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

interface RecentOrdersProps {
  orders: any[];
  showValues?: boolean;
}

const RecentOrders: React.FC<RecentOrdersProps> = ({ orders, showValues = true }) => {
  const getStatusBadge = (status: string | undefined) => {
    if (!status) return <Badge variant="outline">Indefinido</Badge>;
    
    switch (status.toLowerCase()) {
      case 'pendente':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pendente</Badge>;
      case 'entregue':
        return <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100">Entregue</Badge>;
      case 'cancelado':
        return <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100">Cancelado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5" />
          Pedidos Recentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.slice(0, 5).map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  {format(new Date(order.order_date), "dd/MM/yyyy", { locale: ptBR })}
                </TableCell>
                <TableCell>{order.customer_name}</TableCell>
                <TableCell>{getStatusBadge(order.status)}</TableCell>
                <TableCell>
                  {showValues ? (
                    formatCurrency(order.total)
                  ) : (
                    <span className="blur-sm select-none">R$ XXX,XX</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {orders.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  Nenhum pedido encontrado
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

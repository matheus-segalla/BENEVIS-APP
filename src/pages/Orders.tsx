
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import OrderForm from "@/components/orders/OrderForm";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

const Orders = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | undefined>();
  const { orders, loadOrders, deleteOrder } = useData();

  useEffect(() => {
    loadOrders();
  }, []);

  const handleEditOrder = (order: Order) => {
    setEditingOrder(order);
    setIsDialogOpen(true);
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (window.confirm("Tem certeza que deseja excluir este pedido?")) {
      const success = await deleteOrder(orderId);
      if (success) {
        toast.success("Pedido excluído com sucesso!");
      }
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingOrder(undefined);
    loadOrders(); // Recarregar a lista de pedidos após salvar
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <Button
            onClick={() => {
              setEditingOrder(undefined);
              setIsDialogOpen(true);
            }}
          >
            Novo Pedido
          </Button>
        </div>

        {/* Lista de pedidos */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                    Nenhum pedido encontrado
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>{order.customer?.name || "Cliente não encontrado"}</TableCell>
                    <TableCell>
                      {order.order_date && typeof order.order_date === 'string'
                        ? format(new Date(order.order_date), 'dd/MM/yyyy')
                        : order.order_date instanceof Date
                          ? format(order.order_date, 'dd/MM/yyyy')
                          : 'Data desconhecida'}
                    </TableCell>
                    <TableCell>R$ {Number(order.total).toFixed(2)}</TableCell>
                    <TableCell className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditOrder(order)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => order.id && handleDeleteOrder(order.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>
                {editingOrder ? "Editar Pedido" : "Novo Pedido"}
              </DialogTitle>
            </DialogHeader>
            <OrderForm
              order={editingOrder}
              onSubmitSuccess={handleCloseDialog}
            />
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Orders;

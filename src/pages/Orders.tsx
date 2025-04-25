
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import OrdersList from "@/components/orders/OrdersList";
import OrderForm from "@/components/orders/OrderForm";
import OrderDetails from "@/components/orders/OrderDetails";
import { useOrders } from "@/hooks/useOrders";
import { Order } from "@/types/models";
import { useQueryClient } from "@tanstack/react-query";

const Orders = () => {
  const { orders, deleteOrder } = useOrders();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order.id);
    setIsDetailsOpen(true);
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order.id);
    setIsFormOpen(true);
  };

  const handleDeleteOrder = (order: Order) => {
    setOrderToDelete(order.id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (orderToDelete) {
      const success = await deleteOrder(orderToDelete);
      if (success) {
        // Refresh orders data after successful deletion
        queryClient.invalidateQueries({ queryKey: ['orders'] });
      }
      setIsDeleteDialogOpen(false);
      setOrderToDelete(null);
    }
  };

  const getOrderById = (id: string) => {
    return orders?.find((o) => o.id === id);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <Button
            className="bg-construction-600 hover:bg-construction-700"
            onClick={() => {
              setSelectedOrder(null);
              setIsFormOpen(true);
            }}
          >
            Novo Pedido
          </Button>
        </div>

        <OrdersList
          onView={handleViewDetails}
          onEdit={handleEditOrder}
          onDelete={handleDeleteOrder}
        />
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedOrder ? "Editar Pedido" : "Novo Pedido"}</DialogTitle>
          </DialogHeader>
          <OrderForm
            order={selectedOrder ? getOrderById(selectedOrder) : null}
            onSuccess={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Detalhes do Pedido</DialogTitle>
          </DialogHeader>
          {selectedOrder && <OrderDetails order={getOrderById(selectedOrder)!} onClose={() => setIsDetailsOpen(false)} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O pedido será permanentemente excluído.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-500 hover:bg-red-600">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Orders;

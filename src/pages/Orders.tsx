
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import OrderForm from "@/components/orders/OrderForm";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";

const Orders = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | undefined>();
  const { orders, loadOrders } = useData();

  useEffect(() => {
    loadOrders();
  }, []);

  const handleEditOrder = (order: Order) => {
    setEditingOrder(order);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingOrder(undefined);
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

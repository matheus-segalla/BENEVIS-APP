
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import OrderForm from "@/components/orders/OrderForm";
import OrdersList from "@/components/orders/OrdersList";
import OrderDetails from "@/components/orders/OrderDetails";
import { useQuery } from "@tanstack/react-query";
import { useOrders } from "@/hooks/useOrders";
import { Order } from "@/types/models";
import { toast } from "@/components/ui/sonner";

const Orders = () => {
  const { fetchOrders, subscribeToOrders } = useOrders();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const { data: orders, refetch } = useQuery({
    queryKey: ['orders'],
    queryFn: fetchOrders,
  });

  useEffect(() => {
    const unsubscribe = subscribeToOrders();
    return () => {
      unsubscribe();
    };
  }, []);

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedOrder(null);
    refetch();
  };

  const handleCreateOrder = () => {
    setSelectedOrder(null); // Ensure we're starting with a fresh order
    setIsDialogOpen(true);
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsDialogOpen(true);
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const handleCloseDetails = () => {
    setIsDetailsOpen(false);
    setSelectedOrder(null);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <Button
            className="bg-construction-600 hover:bg-construction-700"
            onClick={handleCreateOrder}
          >
            Novo Pedido
          </Button>
        </div>

        <Tabs defaultValue="list">
          <TabsList>
            <TabsTrigger value="list">Lista de Pedidos</TabsTrigger>
          </TabsList>
          <TabsContent value="list" className="mt-6">
            <OrdersList onEdit={handleEditOrder} onView={handleViewOrder} />
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-[80vw] w-full">
          <DialogHeader>
            <DialogTitle>
              {selectedOrder ? 'Editar Pedido' : 'Novo Pedido'}
            </DialogTitle>
          </DialogHeader>
          <OrderForm onSuccess={handleCloseDialog} order={selectedOrder} />
        </DialogContent>
      </Dialog>

      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-[80vw] w-full max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes do Pedido</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <OrderDetails order={selectedOrder} onClose={handleCloseDetails} />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Orders;

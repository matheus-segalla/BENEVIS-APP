
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import OrderForm from "@/components/orders/OrderForm";
import OrdersList from "@/components/orders/OrdersList";

const Orders = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <Button
            className="bg-construction-600 hover:bg-construction-700"
            onClick={() => setIsDialogOpen(true)}
          >
            Novo Pedido
          </Button>
        </div>

        <Tabs defaultValue="list">
          <TabsList>
            <TabsTrigger value="list">Lista de Pedidos</TabsTrigger>
          </TabsList>
          <TabsContent value="list" className="mt-6">
            <OrdersList />
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-[80vw] w-full">
          <DialogHeader>
            <DialogTitle>Novo Pedido</DialogTitle>
          </DialogHeader>
          <OrderForm onSuccess={handleCloseDialog} />
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Orders;

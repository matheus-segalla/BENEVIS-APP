
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CustomerForm from "@/components/customers/CustomerForm";
import CustomersList from "@/components/customers/CustomersList";
import AccountDetails from "@/components/accounts/AccountDetails";
import { useData } from "@/context/DataContext";

const Customers = () => {
  const { customers, findCustomerById } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [viewingAccountId, setViewingAccountId] = useState<string | null>(null);

  const handleEditCustomer = (customerId: string) => {
    setEditingCustomerId(customerId);
    setIsDialogOpen(true);
  };

  const editingCustomer = editingCustomerId ? findCustomerById(editingCustomerId) : undefined;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Clientes</h1>
          <Button
            className="bg-construction-600 hover:bg-construction-700"
            onClick={() => {
              setEditingCustomerId(null);
              setIsDialogOpen(true);
            }}
          >
            Novo Cliente
          </Button>
        </div>

        <Tabs defaultValue="list">
          <TabsList>
            <TabsTrigger value="list">Lista de Clientes</TabsTrigger>
          </TabsList>
          
          <TabsContent value="list" className="mt-6">
            <CustomersList onEdit={handleEditCustomer} />
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? "Editar Cliente" : "Novo Cliente"}
            </DialogTitle>
          </DialogHeader>
          <CustomerForm
            customer={editingCustomer}
            onSubmitSuccess={() => setIsDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Customers;


import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CustomerForm from "@/components/customers/CustomerForm";
import CustomersList from "@/components/customers/CustomersList";
import { useData } from "@/context/DataContext";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const Customers = () => {
  const { fetchCustomers, customers } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setIsLoading(true);
        await fetchCustomers();
      } catch (error) {
        console.error("Error loading customers:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCustomers();
  }, [fetchCustomers]);

  const handleEditCustomer = (customerId: string) => {
    setEditingCustomerId(customerId);
    setIsDialogOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsDialogOpen(false);
    // Refresh customers list after submission
    fetchCustomers();
  };

  const editingCustomer = editingCustomerId ? useData().findCustomerById(editingCustomerId) : undefined;

  if (isLoading && customers.length === 0) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-center">
            <LoadingSpinner size={48} className="mb-4" />
            <p className="text-lg font-medium text-gray-700">Carregando clientes...</p>
          </div>
        </div>
      </Layout>
    );
  }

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

        <div className="mt-6">
          <CustomersList onEdit={handleEditCustomer} />
        </div>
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
            onSubmitSuccess={handleSubmitSuccess}
          />
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Customers;

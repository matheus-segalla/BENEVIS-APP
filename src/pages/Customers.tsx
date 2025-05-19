
import React, { useState, useEffect, useCallback } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CustomerForm from "@/components/customers/CustomerForm";
import CustomersList from "@/components/customers/CustomersList";
import { useData } from "@/context/DataContext";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const Customers = () => {
  const { fetchCustomers, customers } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Exponential backoff for retries (1s, 2s, 4s, 8s, etc.)
  const getBackoffTime = (retry: number) => Math.min(1000 * Math.pow(2, retry), 30000);

  const loadCustomers = useCallback(async (isRetry = false) => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (isRetry) {
        toast.info("Tentando carregar clientes novamente...");
      }
      
      await fetchCustomers();
      setRetryCount(0); // Reset retry count on success
    } catch (err) {
      console.error("Error in Customers page:", err);
      setError(err instanceof Error ? err : new Error("Falha ao carregar clientes"));
      
      // Setup retry with exponential backoff
      if (retryCount < 3) {
        const backoffTime = getBackoffTime(retryCount);
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
          loadCustomers(true);
        }, backoffTime);
      }
    } finally {
      setIsLoading(false);
    }
  }, [fetchCustomers, retryCount]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const handleEditCustomer = (customerId: string) => {
    setEditingCustomerId(customerId);
    setIsDialogOpen(true);
  };

  const handleSubmitSuccess = () => {
    setIsDialogOpen(false);
    // Refresh customers list after submission
    loadCustomers();
  };

  const handleRetry = () => {
    setRetryCount(0);
    loadCustomers(true);
  };

  const editingCustomer = editingCustomerId ? useData().findCustomerById(editingCustomerId) : undefined;

  // Show loading state only on initial load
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

  // Show error state
  if (error && customers.length === 0) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[calc(100vh-200px)]">
          <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200 max-w-md">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao carregar clientes</h2>
            <p className="text-gray-700 mb-4">{error.message}</p>
            <Button 
              onClick={handleRetry}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <RefreshCw className="mr-2 h-4 w-4" /> Tentar novamente
            </Button>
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
          <div className="flex gap-2">
            {isLoading && customers.length > 0 && (
              <div className="flex items-center text-sm text-gray-500">
                <LoadingSpinner size={16} className="mr-2" />
                Atualizando...
              </div>
            )}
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
        </div>

        <div className="mt-6">
          <CustomersList onEdit={handleEditCustomer} />
          
          {/* Refresh button at the bottom */}
          {customers.length > 0 && (
            <div className="mt-4 flex justify-center">
              <Button 
                variant="outline" 
                onClick={() => loadCustomers(true)}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner size={16} className="mr-2" />
                    Atualizando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Atualizar Lista
                  </>
                )}
              </Button>
            </div>
          )}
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

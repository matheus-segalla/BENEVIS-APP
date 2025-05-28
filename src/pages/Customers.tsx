
import React, { useState } from "react";
import ModernLayout from "@/components/ModernLayout";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CustomerForm from "@/components/customers/CustomerForm";
import CustomersList from "@/components/customers/CustomersList";
import { useData } from "@/context/DataContext";
import { Users } from "lucide-react";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";

const Customers = () => {
  const { fetchCustomers } = useData();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);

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

  return (
    <ModernLayout>
      <div className="space-y-6">
        <ColoredPageHeader
          title="Clientes"
          description="Gerencie o cadastro de clientes da empresa"
          icon={Users}
          theme="customers"
          onCreateNew={() => {
            setEditingCustomerId(null);
            setIsDialogOpen(true);
          }}
          createButtonText="Novo Cliente"
        />

        <div className="mt-6">
          <CustomersList onEdit={handleEditCustomer} />
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="[&>button]:hidden">
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? "Editar Cliente" : "Novo Cliente"}
            </DialogTitle>
          </DialogHeader>
          <CustomerForm
            customer={editingCustomer}
            onSubmitSuccess={handleSubmitSuccess}
            onCancel={() => setIsDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </ModernLayout>
  );
};

export default Customers;

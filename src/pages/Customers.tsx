
import React, { useState } from "react";
import ModernLayout from "@/components/ModernLayout";
import CustomerForm from "@/components/customers/CustomerForm";
import CustomersList from "@/components/customers/CustomersList";
import { useData } from "@/context/DataContext";
import { Users } from "lucide-react";
import ColoredPageHeader from "@/components/shared/ColoredPageHeader";
import ThemedDialog from "@/components/ui/themed-dialog";

const Customers = () => {
  const { fetchCustomers, findCustomerById } = useData();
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

  const editingCustomer = editingCustomerId ? findCustomerById(editingCustomerId) : undefined;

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

      <ThemedDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        theme="customers"
        title={editingCustomer ? "Editar Cliente" : "Novo Cliente"}
        description={editingCustomer ? "Modifique os dados do cliente abaixo." : "Preencha os dados do novo cliente."}
        icon={Users}
      >
        <CustomerForm
          customer={editingCustomer}
          onSubmitSuccess={handleSubmitSuccess}
          onCancel={() => setIsDialogOpen(false)}
        />
      </ThemedDialog>
    </ModernLayout>
  );
};

export default Customers;

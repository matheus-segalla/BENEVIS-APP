
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { z } from "zod";
import { useData } from "@/context/DataContext";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

// Import customer form components and schema
import { customerSchema, CustomerFormValues } from "@/schemas/customerSchema";
import CustomerFormFields from "./CustomerFormFields";
import CustomerFormActions from "./CustomerFormActions";
import { toast } from "sonner";
import { Customer } from "@/types/models";

type CustomerFormProps = {
  customer?: Customer;
  onSuccess?: () => void;
  onCancel?: () => void;
  closeDialog?: () => void;
  onSubmitSuccess?: () => void;
};

const CustomerForm: React.FC<CustomerFormProps> = ({
  customer,
  onSuccess,
  onCancel,
  closeDialog,
  onSubmitSuccess,
}) => {
  const { addCustomer, updateCustomer, fetchCustomers } = useData();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = !!customer;

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: customer || {
      name: "",
      phone: "",
      address: "",
    },
  });

  async function onSubmit(data: CustomerFormValues) {
    setIsSubmitting(true);

    try {
      if (isEditing && customer) {
        // Update existing customer - remove email field which doesn't exist in database
        const customerData = {
          name: data.name,
          phone: data.phone || "",
          address: data.address || ""
        };
        
        const updatedCustomer = await updateCustomer(customer.id, customerData);
        if (updatedCustomer) {
          toast.success("Cliente atualizado com sucesso!");
          // Refresh the customer list after updating
          await fetchCustomers();
          if (onSuccess) onSuccess();
          if (onSubmitSuccess) onSubmitSuccess();
          if (closeDialog) closeDialog();
        }
      } else {
        // Add new customer - remove email field
        const customerData = {
          name: data.name,
          phone: data.phone || "",
          address: data.address || ""
        };
        
        // Add new customer
        const newCustomer = await addCustomer(customerData);
        if (newCustomer) {
          toast.success("Cliente adicionado com sucesso!");
          if (onSuccess) onSuccess();
          if (onSubmitSuccess) onSubmitSuccess();
          if (closeDialog) closeDialog();
        }
      }
    } catch (error: any) {
      toast.error(`Erro: ${error.message || "Falha na operação"}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative">
      {/* Custom close button */}
      {onCancel && (
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onCancel}
          className="absolute right-0 top-0 h-8 w-8 rounded-full bg-white shadow-sm border hover:bg-gray-100 z-10" 
          aria-label="Fechar"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-8">
          <CustomerFormFields form={form} />
          <CustomerFormActions 
            isSubmitting={isSubmitting} 
            isEditing={isEditing} 
            onCancel={onCancel} 
          />
        </form>
      </Form>
    </div>
  );
};

export default CustomerForm;

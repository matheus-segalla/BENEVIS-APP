
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { generateId } from "@/utils/dataUtils";
import type { Customer } from "@/types/models";

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);

  const addCustomer = async (customer: Omit<Customer, "id">): Promise<Customer | null> => {
    try {
      const newCustomer = { ...customer, id: generateId() };
      setCustomers([...customers, newCustomer]);
      toast.success("Cliente adicionado com sucesso!");
      return newCustomer;
    } catch (error) {
      console.error("Error adding customer:", error);
      toast.error("Erro ao adicionar cliente");
      return null;
    }
  };

  const updateCustomer = async (id: string, customerUpdate: Partial<Customer>): Promise<Customer | null> => {
    try {
      const updatedCustomer = { id, ...customerUpdate } as Customer;
      setCustomers(customers.map(c => 
        c.id === id ? { ...c, ...customerUpdate } : c
      ));
      toast.success("Cliente atualizado com sucesso!");
      return updatedCustomer;
    } catch (error) {
      console.error("Error updating customer:", error);
      toast.error("Erro ao atualizar cliente");
      return null;
    }
  };

  const deleteCustomer = async (id: string): Promise<boolean> => {
    try {
      setCustomers(customers.filter(c => c.id !== id));
      toast.success("Cliente removido com sucesso!");
      return true;
    } catch (error) {
      console.error("Error deleting customer:", error);
      toast.error("Erro ao remover cliente");
      return false;
    }
  };

  const findCustomerById = (id: string) => {
    return customers.find(c => c.id === id);
  };

  return {
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    findCustomerById
  };
};

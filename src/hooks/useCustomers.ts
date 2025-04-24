
import { useState } from "react";
import { toast } from "@/components/ui/sonner";
import { generateId } from "@/utils/dataUtils";
import type { Customer } from "@/types/models";

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);

  const addCustomer = (customer: Omit<Customer, "id">) => {
    const newCustomer = { ...customer, id: generateId() };
    setCustomers([...customers, newCustomer]);
    toast.success("Cliente adicionado com sucesso!");
    return newCustomer;
  };

  const updateCustomer = (id: string, customerUpdate: Partial<Customer>) => {
    setCustomers(customers.map(c => 
      c.id === id ? { ...c, ...customerUpdate } : c
    ));
    toast.success("Cliente atualizado com sucesso!");
  };

  const deleteCustomer = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
    toast.success("Cliente removido com sucesso!");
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

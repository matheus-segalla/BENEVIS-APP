import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Customer } from "@/types/models";

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCustomers = async () => {
    setIsLoading(true);
    try {
      console.log("Carregando clientes do banco de dados...");
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao carregar clientes:', error);
        toast.error('Erro ao carregar clientes');
        return;
      }

      if (data) {
        setCustomers(data);
        console.log(`${data.length} clientes encontrados.`);
      }
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      toast.error('Erro ao carregar clientes');
    } finally {
      setIsLoading(false);
    }
  };

  const addCustomer = async (customer: Omit<Customer, "id">): Promise<Customer | null> => {
    try {
      console.log("Adicionando cliente:", customer);
      const { data, error } = await supabase
        .from('customers')
        .insert([customer])
        .select()
        .single();

      if (error) {
        console.error("Erro ao adicionar cliente:", error);
        toast.error("Erro ao adicionar cliente");
        return null;
      }

      if (data) {
        setCustomers(prevCustomers => [data, ...prevCustomers]);
        toast.success("Cliente adicionado com sucesso!");
        return data;
      }

      return null;
    } catch (error) {
      console.error("Erro ao adicionar cliente:", error);
      toast.error("Erro ao adicionar cliente");
      return null;
    }
  };

  const updateCustomer = async (id: string, customerUpdate: Partial<Customer>): Promise<Customer | null> => {
    try {
      console.log(`Atualizando cliente ${id} com:`, customerUpdate);
      const { data, error } = await supabase
        .from('customers')
        .update(customerUpdate)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error("Erro ao atualizar cliente:", error);
        toast.error("Erro ao atualizar cliente");
        return null;
      }

      if (data) {
        setCustomers(prevCustomers =>
          prevCustomers.map(customer => (customer.id === id ? data : customer))
        );
        toast.success("Cliente atualizado com sucesso!");
        return data;
      }

      return null;
    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      toast.error("Erro ao atualizar cliente");
      return null;
    }
  };

  const deleteCustomer = async (id: string): Promise<boolean> => {
    try {
      console.log("Excluindo cliente:", id);
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);

      if (error) {
        console.error("Erro ao excluir cliente:", error);
        toast.error("Erro ao excluir cliente");
        return false;
      }

      setCustomers(prevCustomers => prevCustomers.filter(customer => customer.id !== id));
      toast.success("Cliente excluído com sucesso!");
      return true;
    } catch (error) {
      console.error("Erro ao excluir cliente:", error);
      toast.error("Erro ao excluir cliente");
      return false;
    }
  };

  const findCustomerById = (id: string): Customer | undefined => {
    return customers.find(customer => customer.id === id);
  };

  return {
    customers,
    isLoading,
    fetchCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    findCustomerById
  };
};

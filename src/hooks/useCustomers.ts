
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { fetchAllPages } from "@/lib/supabasePagination";
import type { Customer } from "@/types/models";
import { useAuth } from "@/hooks/useAuth";

export const useCustomers = (autoFetch: boolean = true) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const { user } = useAuth();

  const fetchCustomers = async () => {
    if (!user) return [];

    const { data, error } = await fetchAllPages<Customer>((from, to) =>
      supabase
        .from('customers')
        .select('*')
        .order('name', { ascending: true })
        .range(from, to)
    );

    if (error) {
      toast.error("Erro ao carregar clientes");
      console.error(error);
      return [];
    }

    setCustomers(data || []);
    return data || [];
  };

  const addCustomer = async (customer: Omit<Customer, "id">): Promise<Customer | null> => {
    if (!user) {
      toast.error("Usuário não autenticado");
      return null;
    }

    // Make sure name is always present
    if (!customer.name || customer.name.trim() === '') {
      toast.error("Nome do cliente é obrigatório");
      return null;
    }

    // Remove any email property to match database schema
    const { data, error } = await supabase
      .from('customers')
      .insert({
        name: customer.name,
        phone: customer.phone || "",
        address: customer.address || ""
      })
      .select()
      .single();

    if (error) {
      toast.error("Erro ao adicionar cliente");
      console.error(error);
      return null;
    }

    setCustomers(prev => [...prev, data]);
    toast.success("Cliente adicionado com sucesso!");
    return data;
  };

  const updateCustomer = async (id: string, customerUpdate: Partial<Customer>): Promise<Customer | null> => {
    if (!user) {
      toast.error("Usuário não autenticado");
      return null;
    }

    const { data, error } = await supabase
      .from('customers')
      .update({
        name: customerUpdate.name,
        phone: customerUpdate.phone || "",
        address: customerUpdate.address || ""
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      toast.error("Erro ao atualizar cliente");
      console.error(error);
      return null;
    }

    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
    toast.success("Cliente atualizado com sucesso!");
    return data;
  };

  const deleteCustomer = async (id: string): Promise<boolean> => {
    if (!user) {
      toast.error("Usuário não autenticado");
      return false;
    }

    // Removing the orders check since the orders table no longer exists
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error("Erro ao remover cliente");
      console.error(error);
      return false;
    }

    setCustomers(prev => prev.filter(c => c.id !== id));
    toast.success("Cliente removido com sucesso!");
    return true;
  };

  const findCustomerById = (id: string) => {
    return customers.find(c => c.id === id);
  };

  useEffect(() => {
    if (autoFetch && user) {
      fetchCustomers();
    }
  }, [autoFetch, user]);

  return {
    customers,
    setCustomers,
    fetchCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    findCustomerById
  };
};


import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Customer } from "@/types/models";
import { useAuth } from "@/hooks/useAuth";
import { isOfflineMode } from "@/integrations/supabase/connectionManager";

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState(0);
  const { user } = useAuth();

  // Cache time in milliseconds (5 minutes)
  const CACHE_TIME = 5 * 60 * 1000;
  // Request timeout in milliseconds (15 seconds)
  const REQUEST_TIMEOUT = 15000;

  const fetchCustomers = useCallback(async (forceRefresh = false) => {
    if (!user) return;

    // Don't fetch if we're already loading
    if (isLoading) return;

    // Use cached data if available and not forced refresh
    const now = Date.now();
    if (!forceRefresh && customers.length > 0 && now - lastFetchTime < CACHE_TIME) {
      console.log("Using cached customers data");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log("Fetching customers from Supabase");
      
      // Check if we're in offline mode
      if (isOfflineMode()) {
        console.log("App is in offline mode, using cached data");
        setIsLoading(false);
        return;
      }

      // Create an AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

      // Attempt to fetch with timeout
      const { data, error } = await Promise.race([
        supabase
          .from('customers')
          .select('*')
          .order('name', { ascending: true }),
        new Promise<any>((_, reject) => 
          setTimeout(() => reject(new Error("Request timeout")), REQUEST_TIMEOUT)
        )
      ]);

      clearTimeout(timeoutId);

      if (error) {
        throw error;
      }

      // Update state only if component is still mounted (checked by the effect cleanup)
      setCustomers(data || []);
      setLastFetchTime(now);
    } catch (err) {
      console.error("Error fetching customers:", err);
      setError(err instanceof Error ? err : new Error("Failed to load customers"));
      
      // Show different error messages for different failure types
      if (err.message === "Request timeout") {
        toast.error("Tempo limite excedido ao carregar clientes. Verifique sua conexão.");
      } else if (err.code === "PGRST204") {
        toast.error("Erro de conexão com o banco de dados. Tentando novamente...");
      } else {
        toast.error("Erro ao carregar clientes. Por favor, tente novamente.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [user, customers.length, lastFetchTime, isLoading]);

  const addCustomer = async (customer: Omit<Customer, "id">): Promise<Customer | null> => {
    if (!user) {
      toast.error("Usuário não autenticado");
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('customers')
        .insert(customer)
        .select()
        .single();

      if (error) {
        throw error;
      }

      setCustomers(prev => [...prev, data]);
      toast.success("Cliente adicionado com sucesso!");
      return data;
    } catch (error) {
      console.error("Error adding customer:", error);
      toast.error("Erro ao adicionar cliente");
      return null;
    }
  };

  const updateCustomer = async (id: string, customerUpdate: Partial<Customer>): Promise<Customer | null> => {
    if (!user) {
      toast.error("Usuário não autenticado");
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('customers')
        .update(customerUpdate)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
      toast.success("Cliente atualizado com sucesso!");
      return data;
    } catch (error) {
      console.error("Error updating customer:", error);
      toast.error("Erro ao atualizar cliente");
      return null;
    }
  };

  const deleteCustomer = async (id: string): Promise<boolean> => {
    if (!user) {
      toast.error("Usuário não autenticado");
      return false;
    }

    try {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      setCustomers(prev => prev.filter(c => c.id !== id));
      toast.success("Cliente removido com sucesso!");
      return true;
    } catch (error) {
      console.error("Error removing customer:", error);
      toast.error("Erro ao remover cliente");
      return false;
    }
  };

  const findCustomerById = useCallback((id: string) => {
    return customers.find(c => c.id === id);
  }, [customers]);

  // Effect to load customers when user auth state changes
  useEffect(() => {
    let isMounted = true;
    
    if (user && isMounted && customers.length === 0) {
      fetchCustomers();
    }
    
    return () => {
      isMounted = false;
    };
  }, [user, fetchCustomers, customers.length]);

  return {
    customers,
    isLoading,
    error,
    fetchCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    findCustomerById
  };
};

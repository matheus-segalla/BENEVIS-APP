
import { useState, useEffect } from "react";
import { useProducts } from "./useProducts";
import { useCustomers } from "./useCustomers";

export const useInitialLoad = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  const { loadProducts } = useProducts();
  const { fetchCustomers } = useCustomers();

  useEffect(() => {
    const loadEssentialData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Carregar dados essenciais em paralelo para melhor performance
        await Promise.all([
          loadProducts(),
          fetchCustomers()
        ]);
        
        console.log("Dados essenciais carregados com sucesso");
      } catch (err) {
        console.error("Erro ao carregar dados essenciais:", err);
        setError(err instanceof Error ? err : new Error("Falha ao carregar dados essenciais"));
      } finally {
        setIsLoading(false);
      }
    };

    loadEssentialData();
  }, []);

  return { isLoading, error };
};

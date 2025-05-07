
import { useState, useEffect } from "react";
import { useProducts } from "./useProducts";
import { useCustomers } from "./useCustomers";
import { toast } from "@/components/ui/sonner";

export const useInitialLoad = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  
  const { loadProducts, products } = useProducts();
  const { fetchCustomers, customers } = useCustomers();

  useEffect(() => {
    const loadEssentialData = async () => {
      // Verificar se já carregamos os dados antes para evitar recarregamento desnecessário
      if (dataLoaded && products.length > 0 && customers.length > 0) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      
      try {
        // Carregar produtos primeiro, pois são essenciais para todas as operações
        console.log("Iniciando carregamento de produtos...");
        const productsResult = await loadProducts();
        console.log(`${products.length || 0} produtos carregados.`);
        
        // Em seguida, carregar clientes que também são necessários para muitas operações
        console.log("Iniciando carregamento de clientes...");
        await fetchCustomers();
        console.log(`${customers.length || 0} clientes carregados.`);
        
        // Marcar que dados essenciais foram carregados
        setDataLoaded(true);
        console.log("Dados essenciais carregados com sucesso");
        
        toast.success("Sistema iniciado com sucesso!", {
          description: "Produtos e clientes carregados."
        });
      } catch (err) {
        console.error("Erro ao carregar dados essenciais:", err);
        setError(err instanceof Error ? err : new Error("Falha ao carregar dados essenciais"));
        
        toast.error("Erro ao inicializar sistema", {
          description: "Não foi possível carregar produtos e clientes."
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadEssentialData();
  }, []);

  return { 
    isLoading, 
    error, 
    dataLoaded,
    products,
    customers
  };
};

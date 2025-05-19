
import { useState, useEffect, useCallback } from "react";
import { useProducts } from "./useProducts";
import { useCustomers } from "./useCustomers";
import { toast } from "sonner";

export const useInitialLoad = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [toastShown, setToastShown] = useState(false);
  const maxRetries = 3;
  
  const { loadProducts, products } = useProducts();
  const { fetchCustomers, customers } = useCustomers();

  // Separate load function to enable retries
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Carregar produtos primeiro, pois são essenciais para todas as operações
      console.log("Iniciando carregamento de produtos...");
      await loadProducts();
      console.log(`${products.length || 0} produtos carregados.`);
      
      // Em seguida, carregar clientes que também são necessários para muitas operações
      console.log("Iniciando carregamento de clientes...");
      await fetchCustomers();
      console.log(`${customers.length || 0} clientes carregados.`);
      
      // Marcar que dados essenciais foram carregados
      setDataLoaded(true);
      console.log("Dados essenciais carregados com sucesso");
      
      // Only show toast once per session
      if (!toastShown) {
        toast.success("Sistema iniciado com sucesso!", {
          description: "Produtos e clientes carregados."
        });
        setToastShown(true);
      }
      
      return true;
    } catch (err) {
      console.error("Erro ao carregar dados essenciais:", err);
      const errorObj = err instanceof Error ? err : new Error("Falha ao carregar dados essenciais");
      setError(errorObj);
      
      if (retryCount < maxRetries) {
        console.log(`Tentativa ${retryCount + 1} de ${maxRetries} falhou. Tentando novamente...`);
        return false;
      } else {
        if (!toastShown) {
          toast.error("Erro ao inicializar sistema", {
            description: "Não foi possível carregar produtos e clientes."
          });
          setToastShown(true);
        }
        return false;
      }
    } finally {
      setIsLoading(false);
    }
  }, [loadProducts, fetchCustomers, products.length, customers.length, retryCount, maxRetries, toastShown]);

  useEffect(() => {
    // Verificar se já carregamos os dados antes para evitar recarregamento desnecessário
    if (dataLoaded && products.length > 0 && customers.length > 0) {
      setIsLoading(false);
      return;
    }

    // Implement exponential backoff for retries
    const attemptLoad = async () => {
      const success = await loadData();
      
      if (!success && retryCount < maxRetries) {
        const delayMs = Math.pow(2, retryCount) * 1000; // Exponential backoff
        console.log(`Aguardando ${delayMs}ms antes de tentar novamente...`);
        
        setTimeout(() => {
          setRetryCount(prev => prev + 1);
        }, delayMs);
      }
    };

    attemptLoad();
  }, [dataLoaded, products.length, customers.length, loadData, retryCount, maxRetries]);

  return { 
    isLoading, 
    error, 
    dataLoaded,
    products,
    customers
  };
};

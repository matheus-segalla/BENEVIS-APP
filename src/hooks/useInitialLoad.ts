import { useState, useEffect, useCallback, useRef } from "react";
import { useProducts } from "./useProducts";
import { useCustomers } from "./useCustomers";
import { toast } from "sonner";
import { testSupabaseConnection, isOfflineMode } from "@/integrations/supabase/connectionManager";

export const useInitialLoad = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [toastShown, setToastShown] = useState(false);
  const [partialDataMode, setPartialDataMode] = useState(false);
  const [loadStep, setLoadStep] = useState<'products' | 'customers' | 'all'>('all');
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const maxRetries = 5;
  
  const { loadProducts, products } = useProducts();
  const { fetchCustomers, customers } = useCustomers();

  // Clean up abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort("Component unmounted");
        abortControllerRef.current = null;
      }
    };
  }, []);

  // Modified load function with progressive data loading
  const loadData = useCallback(async () => {
    // Create a new AbortController for this load operation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort("New load operation started");
    }
    abortControllerRef.current = new AbortController();
    
    setIsLoading(true);
    setError(null);
    
    try {
      // First check if we can connect to Supabase
      const isConnected = await testSupabaseConnection(true);
      const offline = isOfflineMode();
      
      if (!isConnected && !offline) {
        throw new Error("Falha ao conectar com o banco de dados");
      }
      
      // Always try to load products first, as they're essential
      console.log("Iniciando carregamento de produtos...");
      let productsLoaded = false;
      
      try {
        setLoadStep('products');
        // Abort if component unmounted or operation was canceled
        if (abortControllerRef.current?.signal.aborted) {
          return false;
        }
        
        await loadProducts();
        console.log(`${products.length || 0} produtos carregados.`);
        productsLoaded = true;
      } catch (productError) {
        console.error("Erro ao carregar produtos:", productError);
        if (!offline) {
          toast.error("Não foi possível carregar a lista de produtos");
        }
      }
      
      // Then try to load customers
      console.log("Iniciando carregamento de clientes...");
      let customersLoaded = false;
      
      try {
        setLoadStep('customers');
        // Abort if component unmounted or operation was canceled
        if (abortControllerRef.current?.signal.aborted) {
          return false;
        }
        
        await fetchCustomers();
        console.log(`${customers.length || 0} clientes carregados.`);
        customersLoaded = true;
      } catch (customerError) {
        console.error("Erro ao carregar clientes:", customerError);
        if (!offline) {
          toast.error("Não foi possível carregar a lista de clientes");
        }
      }
      
      // Determine if we have enough data to proceed
      if (productsLoaded || customersLoaded) {
        // If we have at least some data, mark as partial data mode
        setPartialDataMode(!productsLoaded || !customersLoaded);
        setDataLoaded(true);
        console.log(
          partialDataMode ? 
          "Dados parcialmente carregados com sucesso" : 
          "Dados essenciais carregados com sucesso"
        );
        
        // Only show toast once per session
        if (!toastShown) {
          if (partialDataMode && !offline) {
            toast.warning("Sistema iniciado com dados parciais", {
              description: "Algumas funcionalidades podem estar limitadas."
            });
          } else {
            toast.success("Sistema iniciado com sucesso!", {
              description: "Produtos e clientes carregados."
            });
          }
          setToastShown(true);
        }
        
        setLoadStep('all');
        return true;
      } else {
        // If we couldn't load any data, throw an error
        throw new Error("Não foi possível carregar dados essenciais");
      }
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
            description: "Tente recarregar a página ou verificar sua conexão."
          });
          setToastShown(true);
        }
        return false;
      }
    } finally {
      setIsLoading(false);
    }
  }, [
    loadProducts, fetchCustomers, 
    products.length, customers.length, 
    retryCount, maxRetries, toastShown, 
    partialDataMode
  ]);

  useEffect(() => {
    // Keep track of if the component is mounted
    let isMounted = true;
    
    // Verificar se já carregamos os dados antes para evitar recarregamento desnecessário
    if (dataLoaded && (products.length > 0 || customers.length > 0)) {
      setIsLoading(false);
      return;
    }

    // Implement exponential backoff for retries
    const attemptLoad = async () => {
      if (!isMounted) return;
      
      const success = await loadData();
      
      if (!success && retryCount < maxRetries && isMounted) {
        const delayMs = Math.min(Math.pow(2, retryCount) * 1000, 30000); // Exponential backoff, max 30 seconds
        console.log(`Aguardando ${delayMs}ms antes de tentar novamente...`);
        
        setTimeout(() => {
          if (isMounted) {
            setRetryCount(prev => prev + 1);
          }
        }, delayMs);
      }
    };

    attemptLoad();
    
    // Cleanup function
    return () => {
      isMounted = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort("Component unmounted");
        abortControllerRef.current = null;
      }
    };
  }, [dataLoaded, products.length, customers.length, loadData, retryCount, maxRetries]);

  return { 
    isLoading, 
    error, 
    dataLoaded,
    products,
    customers,
    partialDataMode,
    loadStep
  };
};

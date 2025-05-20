
import { useState, useEffect, useCallback } from "react";
import { useProducts } from "./useProducts";
import { useCustomers } from "./useCustomers";
import { toast } from "sonner";
import { useOfflineStatus } from "./useOfflineStatus";

export const useInitialLoad = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [forcedRetry, setForcedRetry] = useState(0);
  
  const { loadProducts, products } = useProducts();
  const { fetchCustomers, customers } = useCustomers();
  const { isOffline } = useOfflineStatus();

  // Function to load cached data from localStorage if available
  const loadCachedData = () => {
    try {
      const cachedProducts = localStorage.getItem('cached_products');
      const cachedCustomers = localStorage.getItem('cached_customers');
      const cacheTimestamp = localStorage.getItem('last_cache_time');
      
      // Check cache age - invalidate if older than 24 hours
      let isCacheValid = true;
      if (cacheTimestamp) {
        const cacheTime = new Date(cacheTimestamp).getTime();
        const now = new Date().getTime();
        const cacheAge = now - cacheTime;
        const maxCacheAge = 24 * 60 * 60 * 1000; // 24 hours
        
        if (cacheAge > maxCacheAge) {
          console.log("Cache is too old, invalidating");
          isCacheValid = false;
        }
      } else {
        isCacheValid = false;
      }
      
      return { 
        hasCachedData: !!(cachedProducts && cachedCustomers && isCacheValid),
        products: cachedProducts && isCacheValid ? JSON.parse(cachedProducts) : [],
        customers: cachedCustomers && isCacheValid ? JSON.parse(cachedCustomers) : []
      };
    } catch (err) {
      console.error("Error loading cached data:", err);
      return { hasCachedData: false, products: [], customers: [] };
    }
  };

  // Function to cache data to localStorage
  const cacheData = (products: any[], customers: any[]) => {
    try {
      if (products && products.length > 0) {
        localStorage.setItem('cached_products', JSON.stringify(products));
      }
      
      if (customers && customers.length > 0) {
        localStorage.setItem('cached_customers', JSON.stringify(customers));
      }
      
      localStorage.setItem('last_cache_time', new Date().toISOString());
    } catch (err) {
      console.error("Error caching data:", err);
    }
  };

  // Function to force a retry
  const retryLoading = useCallback(() => {
    setForcedRetry(prev => prev + 1);
  }, []);

  useEffect(() => {
    const loadEssentialData = async () => {
      // Verificar se já carregamos os dados antes para evitar recarregamento desnecessário
      if (dataLoaded && products.length > 0 && customers.length > 0) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      
      // If offline, try to use cached data
      if (isOffline) {
        console.log("Device is offline, attempting to load cached data");
        const { hasCachedData, products, customers } = loadCachedData();
        
        if (hasCachedData) {
          setDataLoaded(true);
          setIsLoading(false);
          toast.info("Usando dados do cache devido ao modo offline", {
            description: "Algumas funções podem estar limitadas até que você esteja online."
          });
          return;
        } else {
          setError(new Error("Você está offline e não há dados em cache disponíveis"));
          setIsLoading(false);
          return;
        }
      }
      
      try {
        // Carregar produtos primeiro, pois são essenciais para todas as operações
        console.log("Iniciando carregamento de produtos...");
        const loadedProducts = await loadProducts();
        console.log(`${loadedProducts?.length || 0} produtos carregados.`);
        
        // Em seguida, carregar clientes que também são necessários para muitas operações
        console.log("Iniciando carregamento de clientes...");
        await fetchCustomers(); // Just call this to load customers, but don't use its return value directly
        const loadedCustomers = customers; // Use customers from the hook state instead
        console.log(`${loadedCustomers.length || 0} clientes carregados.`);
        
        // Cache the loaded data
        if (loadedProducts && loadedCustomers.length > 0) {
          cacheData(loadedProducts, loadedCustomers);
        }
        
        // Marcar que dados essenciais foram carregados
        setDataLoaded(true);
        console.log("Dados essenciais carregados com sucesso");
        
        toast.success("Sistema iniciado com sucesso!", {
          description: "Produtos e clientes carregados."
        });
        
        setRetryCount(0); // Reset retry counter on success
      } catch (err) {
        console.error("Erro ao carregar dados essenciais:", err);
        setError(err instanceof Error ? err : new Error("Falha ao carregar dados essenciais"));
        
        // If we have cached data, use it as fallback
        const { hasCachedData, products: cachedProducts, customers: cachedCustomers } = loadCachedData();
        if (hasCachedData) {
          toast.warning("Erro ao carregar dados atualizados", {
            description: "Usando dados em cache. Algumas informações podem estar desatualizadas."
          });
          setDataLoaded(true);
          return;
        } else {
          toast.error("Erro ao inicializar sistema", {
            description: "Não foi possível carregar produtos e clientes."
          });
        }
        
        // Increment retry counter
        setRetryCount(prev => prev + 1);
      } finally {
        setIsLoading(false);
      }
    };

    loadEssentialData();
    
    // Add retry logic (up to 3 retries with increasing delay)
    if (error && retryCount < 3 && !isOffline) {
      const retryDelay = Math.pow(2, retryCount) * 3000; // Exponential backoff
      const timer = setTimeout(() => {
        console.log(`Retrying data load attempt ${retryCount + 1}...`);
        loadEssentialData();
      }, retryDelay);
      
      return () => clearTimeout(timer);
    }
  }, [retryCount, isOffline, forcedRetry]);

  return { 
    isLoading, 
    error, 
    dataLoaded,
    products,
    customers,
    retryLoading
  };
};

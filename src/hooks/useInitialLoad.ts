
import { useState, useEffect, useRef, useCallback } from "react";
import { useProducts } from "./useProducts";
import { useCustomers } from "./useCustomers";
import { toast } from "sonner";
import { useOfflineStatus } from "./useOfflineStatus";

export const useInitialLoad = (shouldLoad = true) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const loadAttemptedRef = useRef(false);
  const lastSuccessfulLoadRef = useRef<number | null>(null);
  
  const { loadProducts, products } = useProducts();
  const { fetchCustomers, customers } = useCustomers();
  const { isOffline } = useOfflineStatus();

  // Function to load cached data from localStorage if available
  const loadCachedData = () => {
    try {
      const cachedProducts = localStorage.getItem('cached_products');
      const cachedCustomers = localStorage.getItem('cached_customers');
      const lastCacheTime = localStorage.getItem('last_cache_time');
      
      // Check if cache is recent (within last 24 hours)
      const isCacheRecent = lastCacheTime && 
        (new Date().getTime() - new Date(lastCacheTime).getTime() < 24 * 60 * 60 * 1000);
      
      return { 
        hasCachedData: !!(cachedProducts && cachedCustomers),
        isCacheRecent,
        products: cachedProducts ? JSON.parse(cachedProducts) : [],
        customers: cachedCustomers ? JSON.parse(cachedCustomers) : []
      };
    } catch (err) {
      console.error("Error loading cached data:", err);
      return { hasCachedData: false, isCacheRecent: false, products: [], customers: [] };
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
      lastSuccessfulLoadRef.current = Date.now();
    } catch (err) {
      console.error("Error caching data:", err);
    }
  };

  // Function to refresh data, can be called manually
  const refreshInitialData = useCallback(async (force = false) => {
    // Don't refresh too frequently unless forced
    const now = Date.now();
    const minInterval = 5 * 60 * 1000; // 5 minutes
    
    if (!force && 
        lastSuccessfulLoadRef.current && 
        (now - lastSuccessfulLoadRef.current < minInterval)) {
      console.log("Skipping refresh, data loaded recently");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Attempt to fetch fresh data even if offline (will fail gracefully)
      console.log("Refreshing initial data...");
      const loadedProducts = await loadProducts();
      console.log(`${loadedProducts ? loadedProducts.length : 0} produtos carregados.`);
      
      const loadedCustomers = await fetchCustomers();
      console.log(`${loadedCustomers ? loadedCustomers.length : 0} clientes carregados.`);
      
      // Only cache if we got real data
      if (loadedProducts && Array.isArray(loadedProducts) && loadedProducts.length > 0 && 
          loadedCustomers && Array.isArray(loadedCustomers) && loadedCustomers.length > 0) {
        cacheData(loadedProducts, loadedCustomers);
        setDataLoaded(true);
      }
    } catch (err) {
      console.error("Error refreshing initial data:", err);
      setError(err instanceof Error ? err : new Error("Falha ao atualizar dados"));
      
      // Don't show error toast since this might be a background refresh
    } finally {
      setIsLoading(false);
    }
  }, [loadProducts, fetchCustomers]);

  useEffect(() => {
    // Don't attempt to load if shouldLoad is false
    if (!shouldLoad) {
      setIsLoading(false);
      return;
    }
    
    // Skip if we've already loaded data
    if (dataLoaded && products.length > 0 && customers.length > 0) {
      setIsLoading(false);
      return;
    }

    // Skip if we've already attempted a load in this session
    if (loadAttemptedRef.current) {
      return;
    }
    
    loadAttemptedRef.current = true;
    
    const loadEssentialData = async () => {
      setIsLoading(true);
      setError(null);
      
      // Check if we have recent cached data first
      const { hasCachedData, isCacheRecent, products: cachedProducts, customers: cachedCustomers } = loadCachedData();
      
      // If offline, use cached data without attempting network requests
      if (isOffline) {
        console.log("Device is offline, using cached data");
        
        if (hasCachedData) {
          setDataLoaded(true);
          setIsLoading(false);
          
          // Only show toast if this is the first load
          if (!dataLoaded) {
            toast.info("Usando dados do cache devido ao modo offline", {
              description: "Algumas funções podem estar limitadas até que você esteja online."
            });
          }
          return;
        } else {
          setError(new Error("Você está offline e não há dados em cache disponíveis"));
          setIsLoading(false);
          return;
        }
      }
      
      // If we have recent cache and this is not our first attempt, use cache temporarily but try to update in background
      if (hasCachedData && isCacheRecent && retryCount > 0) {
        setDataLoaded(true);
        setIsLoading(false);
        
        // Continue to try loading fresh data in background
        attemptDataLoad(true);
        return;
      }
      
      // Otherwise, try loading fresh data
      attemptDataLoad(false);
    };
    
    const attemptDataLoad = async (isBackgroundLoad: boolean) => {
      try {
        if (!isBackgroundLoad) {
          setIsLoading(true);
        }
        
        // Carregar produtos primeiro, pois são essenciais para todas as operações
        console.log("Iniciando carregamento de produtos...");
        const loadedProducts = await loadProducts();
        const productsLength = loadedProducts ? (Array.isArray(loadedProducts) ? loadedProducts.length : 0) : 0;
        console.log(`${productsLength} produtos carregados.`);
        
        // Em seguida, carregar clientes que também são necessários para muitas operações
        console.log("Iniciando carregamento de clientes...");
        const loadedCustomers = await fetchCustomers();
        const customersLength = loadedCustomers ? (Array.isArray(loadedCustomers) ? loadedCustomers.length : 0) : 0;
        console.log(`${customersLength} clientes carregados.`);
        
        // Cache the loaded data
        if ((loadedProducts && Array.isArray(loadedProducts) && loadedProducts.length > 0) && 
            (loadedCustomers && Array.isArray(loadedCustomers) && loadedCustomers.length > 0)) {
          cacheData(loadedProducts, loadedCustomers);
        }
        
        // Marcar que dados essenciais foram carregados
        setDataLoaded(true);
        console.log("Dados essenciais carregados com sucesso");
        
        if (!isBackgroundLoad) {
          toast.success("Sistema iniciado com sucesso!", {
            description: "Produtos e clientes carregados."
          });
        }
        
        setRetryCount(0); // Reset retry counter on success
      } catch (err) {
        console.error("Erro ao carregar dados essenciais:", err);
        setError(err instanceof Error ? err : new Error("Falha ao carregar dados essenciais"));
        
        // If we have cached data, use it as fallback
        const { hasCachedData } = loadCachedData();
        if (hasCachedData) {
          if (!isBackgroundLoad) {
            toast.warning("Erro ao carregar dados atualizados", {
              description: "Usando dados em cache. Algumas informações podem estar desatualizadas."
            });
          }
          setDataLoaded(true);
        } else if (!isBackgroundLoad) {
          toast.error("Erro ao inicializar sistema", {
            description: "Não foi possível carregar produtos e clientes."
          });
        }
        
        // Increment retry counter only if this is not a background load
        if (!isBackgroundLoad) {
          setRetryCount(prev => prev + 1);
        }
      } finally {
        if (!isBackgroundLoad) {
          setIsLoading(false);
        }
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
  }, [retryCount, isOffline, shouldLoad, products, customers, loadProducts, fetchCustomers, dataLoaded]);

  return { 
    isLoading, 
    error, 
    dataLoaded,
    products,
    customers,
    refreshInitialData
  };
};

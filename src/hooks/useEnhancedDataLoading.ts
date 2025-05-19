import { useState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { queryClient } from "@/lib/queryClient";
import { PRODUCTS_QUERY_KEY } from "@/hooks/query/products";
import { isOfflineMode } from "@/integrations/supabase/connectionManager";

export const useEnhancedDataLoading = () => {
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  const [isCustomersLoading, setIsCustomersLoading] = useState(false);
  
  // Track ongoing operations with AbortControllers to allow cancellation
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  
  // Clean up all abort controllers on unmount
  useEffect(() => {
    return () => {
      abortControllersRef.current.forEach((controller) => {
        controller.abort("Component unmounted");
      });
      abortControllersRef.current.clear();
    };
  }, []);

  // Generic wrapper for loading operations with timeout and error handling
  const withLoadingState = useCallback(async <T,>(
    key: string,
    setLoadingState: (loading: boolean) => void,
    operation: () => Promise<T>,
    timeoutMs: number = 15000,
    errorMessage: string = "Erro ao carregar dados"
  ): Promise<T | undefined> => {
    // Cancel any previous operation with the same key
    if (abortControllersRef.current.has(key)) {
      abortControllersRef.current.get(key)?.abort("New operation started");
    }
    
    // Create a new AbortController
    const abortController = new AbortController();
    abortControllersRef.current.set(key, abortController);
    
    setLoadingState(true);
    try {
      // Set up timeout
      const timeoutId = setTimeout(() => {
        abortController.abort("Operation timeout");
      }, timeoutMs);
      
      // Check if we're in offline mode
      if (isOfflineMode()) {
        console.log(`Operating in offline mode for: ${key}`);
        // In offline mode, we still set loading state but don't actually perform the operation
        clearTimeout(timeoutId);
        return undefined;
      }
      
      // Perform the operation with timeout
      const result = await Promise.race([
        operation(),
        new Promise<never>((_, reject) => {
          // Listen for abort signal
          abortController.signal.addEventListener("abort", () => {
            reject(new Error(`Operation ${key} was aborted: ${abortController.signal.reason}`));
          });
        })
      ]);
      
      // Operation completed successfully
      clearTimeout(timeoutId);
      abortControllersRef.current.delete(key);
      return result;
    } catch (error) {
      console.error(`Error in ${key}:`, error);
      
      // Only show toast if not aborted due to component unmount
      if (!(error instanceof DOMException && error.name === "AbortError" && 
            abortController.signal.reason === "Component unmounted")) {
        toast.error(errorMessage, {
          description: error instanceof Error ? error.message : "Tente novamente mais tarde"
        });
      }
      
      return undefined;
    } finally {
      setLoadingState(false);
      // Clean up the abort controller reference if it's still there
      if (abortControllersRef.current.get(key) === abortController) {
        abortControllersRef.current.delete(key);
      }
    }
  }, []);

  // Wrap original loading functions with enhanced loading state management
  const loadOrdersWithState = useCallback(async (originalLoadOrders: () => Promise<any>) => {
    return withLoadingState(
      "orders",
      setIsOrdersLoading,
      originalLoadOrders,
      15000,
      "Erro ao carregar pedidos"
    ) || [];
  }, [withLoadingState]);

  const loadBudgetsWithState = useCallback(async (originalLoadBudgets: () => Promise<void>) => {
    await withLoadingState(
      "budgets",
      setIsBudgetsLoading,
      originalLoadBudgets,
      15000,
      "Erro ao carregar orçamentos"
    );
  }, [withLoadingState]);

  const enhancedLoadProducts = useCallback(async (loadProducts: () => Promise<any>) => {
    const result = await withLoadingState(
      "products",
      setIsProductsLoading,
      loadProducts,
      15000,
      "Erro ao carregar produtos"
    ) || [];
    
    // Invalidate React Query cache to keep it in sync with the legacy state
    queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    return result;
  }, [withLoadingState]);

  // New function for loading customers with enhanced error handling
  const enhancedLoadCustomers = useCallback(async (fetchCustomers: () => Promise<any>) => {
    return await withLoadingState(
      "customers",
      setIsCustomersLoading,
      fetchCustomers,
      15000,
      "Erro ao carregar clientes"
    );
  }, [withLoadingState]);

  return {
    // Loading states
    isOrdersLoading,
    isBudgetsLoading,
    isAccountsLoading,
    isProductsLoading,
    isCustomersLoading,
    
    // Enhanced loading functions
    loadOrdersWithState,
    loadBudgetsWithState,
    enhancedLoadProducts,
    enhancedLoadCustomers
  };
};

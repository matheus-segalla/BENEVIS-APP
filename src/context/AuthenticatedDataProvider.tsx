import React, { useState, useEffect, useCallback } from "react";
import { DataContext } from "./DataContext";
import { useQueryClient } from "@tanstack/react-query";
import { PRODUCTS_QUERY_KEY } from "@/hooks/query/products";
import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useAccounts } from "@/hooks/useAccounts";
import { useOrders } from "@/hooks/useOrders";
import { useBudgets } from "@/hooks/useBudgets";
import { useInitialLoad } from "@/hooks/useInitialLoad";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { testSupabaseConnection, forceConnectionCheck } from "@/integrations/supabase/connectionManager";

// This component only gets rendered when user is authenticated
export const AuthenticatedDataProvider = ({ children }: { children: React.ReactNode }) => {
  // Use React Query's QueryClient for data invalidation
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  // Loader states
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  
  // Initial data loading - produtos e clientes
  const { 
    isLoading: isInitialDataLoading, 
    error: initialDataError, 
    products: initialProducts, 
    customers: initialCustomers 
  } = useInitialLoad();
  
  // Function to retry loading initial data
  const retryInitialDataLoad = useCallback(async () => {
    if (isRetrying) return;
    
    setIsRetrying(true);
    setHasError(false);
    
    try {
      // Force a connection check
      await testSupabaseConnection(true);
      
      // Wait a bit to ensure connection is established
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Reload page to restart the data loading process
      window.location.reload();
    } catch (error) {
      console.error("Error retrying initial data load:", error);
      setHasError(true);
      setErrorMessage("Falha ao tentar recarregar dados");
      setRetryCount(prev => prev + 1);
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying]);
  
  // Effect to handle initialization errors
  useEffect(() => {
    if (initialDataError) {
      console.error("Error loading essential data:", initialDataError);
      setHasError(true);
      setErrorMessage(initialDataError.message || "Erro ao carregar dados essenciais");
      
      // Auto-retry after a delay, up to 3 times
      if (retryCount < 3 && !isRetrying) {
        const timeoutId = setTimeout(() => {
          retryInitialDataLoad();
        }, 3000 * (retryCount + 1)); // Increase delay with each retry
        
        return () => clearTimeout(timeoutId);
      }
    }
  }, [initialDataError, retryCount, isRetrying, retryInitialDataLoad]);

  // Try to recover hooks even if there are issues
  try {
    const { 
      products, 
      addProduct, 
      updateProduct, 
      deleteProduct, 
      findProductById,
      loadProducts,
      isLoading: isProductsLoading
    } = useProducts();

    const {
      customers,
      addCustomer: originalAddCustomer,
      updateCustomer,
      deleteCustomer,
      findCustomerById,
      fetchCustomers,
      isLoading: isCustomersLoading
    } = useCustomers();

    // Wrap addCustomer to automatically refresh the customers list
    const addCustomer = async (...args: Parameters<typeof originalAddCustomer>) => {
      const result = await originalAddCustomer(...args);
      // Immediately fetch customers after adding one to ensure the list is up-to-date
      if (result) {
        await fetchCustomers();
      }
      return result;
    };

    const {
      accounts,
      getAccountForCustomer,
      addPaymentToAccount,
      addItemToAccount
    } = useAccounts();

    const {
      orders,
      loadOrders: originalLoadOrders,
      addOrder,
      updateOrder,
      deleteOrder,
      filterOrdersByPeriod
    } = useOrders();

    const {
      budgets,
      loadBudgets: originalLoadBudgets,
      addBudget,
      updateBudget,
      deleteBudget,
    } = useBudgets();

    // Wrap original loading functions with loading state management and error handling
    const loadOrdersWithState = async () => {
      if (orders.length > 0) {
        return orders; // Return cached orders if already loaded
      }
      
      setIsOrdersLoading(true);
      try {
        // Set up a timeout to prevent hanging
        const timeoutPromise = new Promise<[]>((_, reject) => 
          setTimeout(() => reject(new Error("Timeout loading orders")), 15000)
        );
        
        // Race the real operation against the timeout
        const result = await Promise.race([
          originalLoadOrders(),
          timeoutPromise
        ]);
        
        return result;
      } catch (error) {
        console.error("Error loading orders:", error);
        toast.error("Erro ao carregar pedidos. Tente novamente mais tarde.");
        return [];
      } finally {
        setIsOrdersLoading(false);
      }
    };

    // Modified to match DataContextType's return type (void)
    const loadBudgetsWithState = async () => {
      if (budgets.length > 0) {
        return; // Return early if budgets are already loaded
      }
      
      setIsBudgetsLoading(true);
      try {
        // Set up a timeout to prevent hanging
        const timeoutPromise = new Promise<void>((_, reject) => 
          setTimeout(() => reject(new Error("Timeout loading budgets")), 15000)
        );
        
        // Race the real operation against the timeout
        await Promise.race([
          originalLoadBudgets(),
          timeoutPromise
        ]);
        
      } catch (error) {
        console.error("Error loading budgets:", error);
        toast.error("Erro ao carregar orçamentos. Tente novamente mais tarde.");
      } finally {
        setIsBudgetsLoading(false);
      }
    };

    // New enhanced loadProducts that invalidates React Query cache
    const enhancedLoadProducts = async () => {
      try {
        // Set up a timeout to prevent hanging
        const timeoutPromise = new Promise<[]>((_, reject) => 
          setTimeout(() => reject(new Error("Timeout loading products")), 15000)
        );
        
        // Race the real operation against the timeout
        const result = await Promise.race([
          loadProducts(),
          timeoutPromise
        ]);
        
        // Invalidate React Query cache to keep it in sync with the legacy state
        queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
        return result;
      } catch (error) {
        console.error("Error loading products:", error);
        toast.error("Erro ao carregar produtos. Tente novamente mais tarde.");
        return [];
      }
    };

    // Show loading state if essential data is still loading
    if (isInitialDataLoading) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <LoadingSpinner size={48} className="mb-4" />
            <p className="text-lg font-medium text-gray-700">Carregando produtos e clientes...</p>
          </div>
        </div>
      );
    }

    // Show error state if loading essential data failed
    if (hasError || initialDataError) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
            <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao carregar dados essenciais</h2>
            <p className="text-gray-700 mb-4">{errorMessage || (initialDataError?.message || "Ocorreu um erro desconhecido")}</p>
            <div className="flex gap-2 justify-center mt-4">
              <button 
                onClick={retryInitialDataLoad}
                disabled={isRetrying}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:bg-red-300"
              >
                {isRetrying ? (
                  <>
                    <LoadingSpinner size={16} className="inline mr-2" />
                    Reconectando...
                  </>
                ) : (
                  'Tentar novamente'
                )}
              </button>
              <button 
                onClick={() => navigate("/auth")}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Ir para login
              </button>
            </div>
          </div>
        </div>
      );
    }

    const value = {
      // Use the initial products/customers that were loaded during initialization
      // This ensures we always have data available from the start
      products: products.length > 0 ? products : initialProducts,
      customers: customers.length > 0 ? customers : initialCustomers,
      accounts,
      orders,
      budgets,
      
      // Loading states
      isInitialDataLoading,
      isOrdersLoading,
      isBudgetsLoading,
      isAccountsLoading,
      isProductsLoading,
      isCustomersLoading,
      
      // Essential data functions
      addProduct,
      updateProduct,
      deleteProduct,
      addCustomer, // Using our wrapped version that auto-refreshes
      updateCustomer,
      deleteCustomer,
      
      // On-demand loading
      loadOrders: loadOrdersWithState,
      loadBudgets: loadBudgetsWithState, // Using our fixed version that returns void
      loadProducts: enhancedLoadProducts,
      fetchCustomers,
      
      // Utility functions
      addPaymentToAccount,
      addItemToAccount,
      getAccountForCustomer,
      findProductById,
      findCustomerById,
      addOrder,
      updateOrder,
      deleteOrder,
      filterOrdersByPeriod,
      
      // Budget functionality
      addBudget,
      updateBudget,
      deleteBudget,
    };
    
    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
    
  } catch (error) {
    // If any of the hooks fail, provide a fallback context
    console.error("Error initializing data hooks:", error);
    
    // Return error UI
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
          <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao inicializar hooks de dados</h2>
          <p className="text-gray-700 mb-4">{error instanceof Error ? error.message : "Ocorreu um erro desconhecido"}</p>
          <div className="flex gap-2 justify-center mt-4">
            <button 
              onClick={() => {
                // Force connection check before reload
                forceConnectionCheck();
                setTimeout(() => window.location.reload(), 1000);
              }}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Tentar novamente
            </button>
            <button 
              onClick={() => navigate("/auth")}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Ir para login
            </button>
          </div>
        </div>
      </div>
    );
  }
};

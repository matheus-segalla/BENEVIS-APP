import React, { useState, useEffect } from "react";
import { DataContext } from "./DataContext";
import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useAccounts } from "@/hooks/useAccounts";
import { useOrders } from "@/hooks/useOrders";
import { useBudgets } from "@/hooks/useBudgets";
import { useInitialLoad } from "@/hooks/useInitialLoad";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useQueryClient } from "@tanstack/react-query";
import { PRODUCTS_QUERY_KEY } from "@/hooks/query/products";
import { useOfflineStatus } from "@/hooks/useOfflineStatus";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import type { AccountItem } from "@/types/accounts";
import type { Order, OrderItem } from "@/types/orders";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  // Use React Query's QueryClient for data invalidation
  const queryClient = useQueryClient();
  
  // Loader states
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const [loadRetries, setLoadRetries] = useState(0);
  const [resetInProgress, setResetInProgress] = useState(false);
  const { isOffline } = useOfflineStatus();
  
  // Initial data loading - produtos e clientes
  const { 
    isLoading: isInitialDataLoading, 
    error: initialDataError, 
    products: initialProducts, 
    customers: initialCustomers,
    retryLoading 
  } = useInitialLoad();
  
  const { 
    products, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    findProductById,
    loadProducts
  } = useProducts();

  const {
    customers,
    addCustomer: originalAddCustomer,
    updateCustomer,
    deleteCustomer,
    findCustomerById,
    fetchCustomers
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

  // Function to clear local storage and reset application state
  const handleReset = async () => {
    if (resetInProgress) return;

    if (confirm("Esta ação limpará todos os dados em cache. Você confirma?")) {
      setResetInProgress(true);
      try {
        // Clear localStorage
        localStorage.clear();
        
        // Clear IndexedDB if available
        const databases = await window.indexedDB.databases();
        databases.forEach(db => {
          if (db.name) window.indexedDB.deleteDatabase(db.name);
        });
        
        toast.success("Cache limpo com sucesso!");
        
        // Reload the page to start fresh
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch (error) {
        console.error("Erro ao limpar cache:", error);
        toast.error("Erro ao limpar cache");
        setResetInProgress(false);
      }
    }
  };

  // Enhanced load functions with better error handling
  const loadOrdersWithState = async () => {
    if (orders.length > 0) {
      return orders; // Return cached orders if already loaded
    }
    
    setIsOrdersLoading(true);
    try {
      const result = await originalLoadOrders();
      if (!result || (Array.isArray(result) && result.length === 0)) {
        console.warn("Nenhum pedido carregado ou retornado como array vazio");
      }
      return result;
    } catch (error) {
      console.error("Erro ao carregar pedidos:", error);
      toast.error("Erro ao carregar pedidos");
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const loadBudgetsWithState = async () => {
    if (budgets.length > 0) {
      return; // Skip loading if already loaded
    }
    
    setIsBudgetsLoading(true);
    try {
      await originalLoadBudgets();
    } catch (error) {
      console.error("Erro ao carregar orçamentos:", error);
      toast.error("Erro ao carregar orçamentos");
    } finally {
      setIsBudgetsLoading(false);
    }
  };

  // New enhanced loadProducts that invalidates React Query cache
  const enhancedLoadProducts = async () => {
    try {
      const result = await loadProducts();
      // Invalidate React Query cache to keep it in sync with the legacy state
      queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
      return result;
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      toast.error("Erro ao carregar produtos");
      return [];
    }
  };

  // Handle retry loading if initial data fails
  useEffect(() => {
    if (initialDataError && loadRetries < 3) {
      const timer = setTimeout(() => {
        console.log(`Tentativa ${loadRetries + 1} de 3 para carregar dados iniciais...`);
        retryLoading();
        setLoadRetries(prev => prev + 1);
      }, 3000 * (loadRetries + 1));
      
      return () => clearTimeout(timer);
    }
  }, [initialDataError, loadRetries, retryLoading]);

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
  if (initialDataError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200 max-w-md mx-auto">
          <AlertTriangle size={48} className="mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao carregar dados essenciais</h2>
          <p className="text-gray-700 mb-4">{initialDataError.message}</p>
          <div className="space-y-3">
            <Button 
              onClick={() => window.location.reload()}
              variant="destructive"
              className="w-full"
            >
              Tentar novamente
            </Button>
            <Button 
              onClick={handleReset}
              variant="outline"
              className="w-full"
              disabled={resetInProgress}
            >
              Limpar cache e reiniciar
            </Button>
            <p className="text-xs text-gray-500 pt-2">
              Se o problema persistir, tente usar outro navegador ou verifique sua conexão com a internet.
            </p>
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
    
    // Essential data functions
    addProduct,
    updateProduct,
    deleteProduct,
    addCustomer, // Using our wrapped version that auto-refreshes
    updateCustomer,
    deleteCustomer,
    
    // On-demand loading
    loadOrders: loadOrdersWithState,
    loadBudgets: loadBudgetsWithState,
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
};

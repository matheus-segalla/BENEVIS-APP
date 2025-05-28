import React, { useState, useEffect, useMemo, useCallback } from "react";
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
import { useAuth } from "@/hooks/useAuth";
import { useOfflineStatus } from "@/hooks/useOfflineStatus";
import type { Account } from "@/types/accounts";
import type { Order, OrderItem } from "@/types/orders";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

// Cache global para evitar recarregamentos desnecessários
const dataCache = new Map();
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutos

interface CacheEntry {
  data: any;
  timestamp: number;
}

const getCachedData = (key: string): any => {
  const entry: CacheEntry | undefined = dataCache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_DURATION) {
    return entry.data;
  }
  return null;
};

const setCachedData = (key: string, data: any) => {
  dataCache.set(key, { data, timestamp: Date.now() });
};

export const OptimizedDataProvider = ({ children }: { children: React.ReactNode }) => {
  // Use React Query's QueryClient for data invalidation
  const queryClient = useQueryClient();
  
  // Auth state
  const { user, loading: authLoading, sessionChecked } = useAuth();
  const { isOffline, connectionStatus } = useOfflineStatus();
  
  // Only start loading data after authentication is confirmed
  const shouldLoadData = sessionChecked && user && !authLoading;
  
  // Loader states
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const [dataRefreshTrigger, setDataRefreshTrigger] = useState(0);
  
  // Initial data loading - produtos e clientes
  const { 
    isLoading: isInitialDataLoading, 
    error: initialDataError, 
    products: initialProducts, 
    customers: initialCustomers,
    refreshInitialData
  } = useInitialLoad(shouldLoadData);
  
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

  // Memoizar data de conexão para evitar re-renders
  const connectionData = useMemo(() => ({
    isOffline,
    connectionStatus
  }), [isOffline, connectionStatus]);

  // Force refresh data when coming back online (with debounce)
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    if (connectionStatus === 'online' && dataRefreshTrigger === 0 && shouldLoadData) {
      timeoutId = setTimeout(() => {
        setDataRefreshTrigger(prev => prev + 1);
        refreshInitialData();
        queryClient.invalidateQueries();
      }, 1000); // Debounce de 1 segundo
    }
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [connectionStatus, dataRefreshTrigger, shouldLoadData, refreshInitialData, queryClient]);

  // Wrap addCustomer to automatically refresh the customers list
  const addCustomer = useCallback(async (...args: Parameters<typeof originalAddCustomer>) => {
    const result = await originalAddCustomer(...args);
    // Immediately fetch customers after adding one to ensure the list is up-to-date
    if (result) {
      await fetchCustomers();
      // Invalidar cache relacionado
      dataCache.delete('customers');
    }
    return result;
  }, [originalAddCustomer, fetchCustomers]);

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

  // Wrap original loading functions with cache and loading state management
  const loadOrdersWithState = useCallback(async (): Promise<Order[]> => {
    // Verificar cache primeiro
    const cachedOrders = getCachedData('orders');
    if (cachedOrders && orders.length === 0) {
      return cachedOrders;
    }
    
    if (orders.length > 0) {
      return orders; // Return cached orders if already loaded
    }
    
    setIsOrdersLoading(true);
    try {
      const result = await originalLoadOrders();
      setCachedData('orders', result);
      return result;
    } finally {
      setIsOrdersLoading(false);
    }
  }, [orders, originalLoadOrders]);

  const loadBudgetsWithState = useCallback(async () => {
    // Verificar cache primeiro
    const cachedBudgets = getCachedData('budgets');
    if (cachedBudgets && budgets.length === 0) {
      return;
    }
    
    if (budgets.length > 0) {
      return; // Skip loading if already loaded
    }
    
    setIsBudgetsLoading(true);
    try {
      await originalLoadBudgets();
      setCachedData('budgets', budgets);
    } finally {
      setIsBudgetsLoading(false);
    }
  }, [budgets, originalLoadBudgets]);

  // New enhanced loadProducts that invalidates React Query cache
  const enhancedLoadProducts = useCallback(async () => {
    const result = await loadProducts();
    // Invalidate React Query cache to keep it in sync with the legacy state
    queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    // Atualizar cache
    setCachedData('products', result);
    return result;
  }, [loadProducts, queryClient]);

  // New function to force reload all data
  const refreshAllData = useCallback(async () => {
    try {
      // Limpar cache
      dataCache.clear();
      
      // Invalidate all queries
      queryClient.invalidateQueries();
      
      // Reload initial data
      await refreshInitialData();
      
      // Reload specific data sets
      await enhancedLoadProducts();
      await fetchCustomers();
      
      // Only load orders and budgets if they were previously loaded
      if (orders.length > 0) {
        await loadOrdersWithState();
      }
      
      if (budgets.length > 0) {
        await loadBudgetsWithState();
      }
      
      return true;
    } catch (error) {
      console.error("Error refreshing all data:", error);
      return false;
    }
  }, [refreshInitialData, enhancedLoadProducts, fetchCustomers, orders.length, budgets.length, loadOrdersWithState, loadBudgetsWithState, queryClient]);

  // Show loading state if essential data is still loading
  if (authLoading || (shouldLoadData && isInitialDataLoading)) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <LoadingSpinner size={48} className="mb-4" />
          <p className="text-lg font-medium text-gray-700">
            {authLoading ? "Verificando autenticação..." : "Carregando produtos e clientes..."}
          </p>
        </div>
      </div>
    );
  }

  // Show error state if loading essential data failed
  if (shouldLoadData && initialDataError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
          <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao carregar dados essenciais</h2>
          <p className="text-gray-700">{initialDataError.message}</p>
          <div className="flex gap-2 justify-center mt-4">
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Tentar novamente
            </button>
            <button 
              onClick={refreshAllData}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Recarregar dados
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Memoizar o valor do contexto para evitar re-renders desnecessários
  const value = useMemo(() => ({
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
    loadProducts: enhancedLoadProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    fetchCustomers,
    addCustomer, // Using our wrapped version that auto-refreshes
    updateCustomer,
    deleteCustomer,
    
    // On-demand loading  
    loadOrders: loadOrdersWithState,
    loadBudgets: loadBudgetsWithState,
    refreshAllData,
    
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
  }), [
    products, initialProducts, customers, initialCustomers, accounts, orders, budgets,
    isInitialDataLoading, isOrdersLoading, isBudgetsLoading, isAccountsLoading,
    enhancedLoadProducts, addProduct, updateProduct, deleteProduct, fetchCustomers,
    addCustomer, updateCustomer, deleteCustomer, loadOrdersWithState, loadBudgetsWithState,
    refreshAllData, addPaymentToAccount, addItemToAccount, getAccountForCustomer,
    findProductById, findCustomerById, addOrder, updateOrder, deleteOrder,
    filterOrdersByPeriod, addBudget, updateBudget, deleteBudget
  ]);
  
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

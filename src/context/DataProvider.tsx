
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
import { useAuth } from "@/hooks/useAuth";
import { useOfflineStatus } from "@/hooks/useOfflineStatus";
import type { Account } from "@/types/accounts";
import type { Order, OrderItem } from "@/types/orders";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  // Use React Query's QueryClient for data invalidation
  const queryClient = useQueryClient();
  
  // Auth state
  const { user, loading: authLoading, sessionChecked } = useAuth();
  
  // Only use offline status if we have a valid React context
  const offlineStatus = useOfflineStatus();
  const { isOffline, connectionStatus } = offlineStatus || { isOffline: false, connectionStatus: 'online' as const };
  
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

  // Force refresh data when coming back online
  useEffect(() => {
    if (connectionStatus === 'online' && dataRefreshTrigger === 0 && shouldLoadData) {
      // Only trigger a refresh if we were previously offline and now online
      setDataRefreshTrigger(prev => prev + 1);
      refreshInitialData();
      queryClient.invalidateQueries();
    }
  }, [connectionStatus, dataRefreshTrigger, shouldLoadData, refreshInitialData, queryClient]);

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

  // Wrap original loading functions with loading state management
  const loadOrdersWithState = async (): Promise<Order[]> => {
    if (orders.length > 0) {
      return orders; // Return cached orders if already loaded
    }
    
    setIsOrdersLoading(true);
    try {
      const result = await originalLoadOrders();
      return result;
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
    } finally {
      setIsBudgetsLoading(false);
    }
  };

  // New enhanced loadProducts that invalidates React Query cache
  const enhancedLoadProducts = async () => {
    const result = await loadProducts();
    // Invalidate React Query cache to keep it in sync with the legacy state
    queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
    return result;
  };

  // New function to force reload all data
  const refreshAllData = async () => {
    try {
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
  };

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
  };
  
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

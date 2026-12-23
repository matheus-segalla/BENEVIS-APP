import React, { useState, useEffect, useRef, useMemo } from "react";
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
  
  // Always call hooks in the same order
  const { isOffline, connectionStatus } = useOfflineStatus();
  
  // Only start loading data after authentication is confirmed
  const shouldLoadData = sessionChecked && user && !authLoading;
  
  // Loader states
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const wasOfflineRef = useRef(false);
  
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
    setProducts,
    addProduct, 
    updateProduct, 
    deleteProduct, 
    findProductById,
    loadProducts
  } = useProducts();

  const {
    customers,
    setCustomers,
    addCustomer: originalAddCustomer,
    updateCustomer,
    deleteCustomer,
    findCustomerById,
    fetchCustomers
  } = useCustomers(false);

  // Hidrata estado único de produtos e clientes a partir da carga inicial
  useEffect(() => {
    if (initialProducts.length > 0) {
      setProducts(initialProducts);
    }
  }, [initialProducts, setProducts]);

  useEffect(() => {
    if (initialCustomers.length > 0) {
      setCustomers(initialCustomers);
    }
  }, [initialCustomers, setCustomers]);

  // Force refresh data ONLY when recovering from an offline state
  useEffect(() => {
    if (connectionStatus === 'offline') {
      wasOfflineRef.current = true;
      return;
    }

    if (connectionStatus === 'online' && wasOfflineRef.current && shouldLoadData) {
      wasOfflineRef.current = false;
      refreshInitialData();
      queryClient.invalidateQueries();
    }
  }, [connectionStatus, shouldLoadData, refreshInitialData, queryClient]);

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
  const loadOrdersWithState = async (force: boolean = false): Promise<Order[]> => {
    if (!force && orders.length > 0) {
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

  const loadBudgetsWithState = async (force: boolean = false) => {
    if (!force && budgets.length > 0) {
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
        await loadOrdersWithState(true);
      }
      
      if (budgets.length > 0) {
        await loadBudgetsWithState(true);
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

  const value = useMemo(() => ({
    products,
    customers,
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
    products,
    customers,
    accounts,
    orders,
    budgets,
    isInitialDataLoading,
    isOrdersLoading,
    isBudgetsLoading,
    isAccountsLoading,
  ]);
  
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

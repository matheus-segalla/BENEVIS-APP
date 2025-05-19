import React, { useState } from "react";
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

// This component only gets rendered when user is authenticated
export const AuthenticatedDataProvider = ({ children }: { children: React.ReactNode }) => {
  // Use React Query's QueryClient for data invalidation
  const queryClient = useQueryClient();
  
  // Loader states
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(false);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  
  // Initial data loading - produtos e clientes
  const { isLoading: isInitialDataLoading, error: initialDataError, products: initialProducts, customers: initialCustomers } = useInitialLoad();
  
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

  // Wrap original loading functions with loading state management
  const loadOrdersWithState = async () => {
    if (orders.length > 0) {
      return orders; // Return cached orders if already loaded
    }
    
    setIsOrdersLoading(true);
    try {
      const result = await originalLoadOrders();
      return result;
    } catch (error) {
      console.error("Error loading orders:", error);
      toast.error("Erro ao carregar pedidos");
      return [];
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
      console.error("Error loading budgets:", error);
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
      console.error("Error loading products:", error);
      toast.error("Erro ao carregar produtos");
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
  if (initialDataError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
          <h2 className="text-xl font-semibold text-red-600 mb-2">Erro ao carregar dados essenciais</h2>
          <p className="text-gray-700">{initialDataError.message}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Tentar novamente
          </button>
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

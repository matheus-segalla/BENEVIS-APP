
import React, { useEffect } from "react";
import { DataContext } from "./DataContext";
import { useQueryClient } from "@tanstack/react-query";
import { PRODUCTS_QUERY_KEY } from "@/hooks/query/products";
import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useAccounts } from "@/hooks/useAccounts";
import { useOrders } from "@/hooks/useOrders";
import { useBudgets } from "@/hooks/useBudgets";
import { useInitialLoad } from "@/hooks/useInitialLoad";
import { useNavigate } from "react-router-dom";
import { useConnectionError } from "@/hooks/useConnectionError";
import { useEnhancedDataLoading } from "@/hooks/useEnhancedDataLoading";
import { createDataContextValue } from "./utils/createDataContextValue";
import { InitialDataLoadingState } from "@/components/data/InitialDataLoadingState";
import { InitialDataErrorState } from "@/components/data/InitialDataErrorState";
import { InitializationErrorState } from "@/components/data/InitializationErrorState";
import { toast } from "sonner";

// This component only gets rendered when user is authenticated
export const AuthenticatedDataProvider = ({ children }: { children: React.ReactNode }) => {
  // Use React Query's QueryClient for data invalidation
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  const { 
    hasError, setHasError,
    errorMessage, setErrorMessage,
    retryCount, setRetryCount,
    isRetrying, retryInitialDataLoad
  } = useConnectionError();
  
  const {
    isOrdersLoading, isBudgetsLoading, isAccountsLoading, 
    isProductsLoading, isCustomersLoading,
    loadOrdersWithState, loadBudgetsWithState, 
    enhancedLoadProducts, enhancedLoadCustomers
  } = useEnhancedDataLoading();
  
  // Initial data loading - produtos e clientes
  const { 
    isLoading: isInitialDataLoading, 
    error: initialDataError, 
    products: initialProducts, 
    customers: initialCustomers 
  } = useInitialLoad();
  
  // Effect to handle initialization errors
  useEffect(() => {
    if (initialDataError) {
      console.error("Error loading essential data:", initialDataError);
      setHasError(true);
      setErrorMessage(initialDataError.message || "Erro ao carregar dados essenciais");
    }
  }, [initialDataError, setHasError, setErrorMessage]);

  // Always initialize these hooks, regardless of whether we'll use them or not
  // This prevents the "rendered more hooks than before" error
  const productsData = useProducts();
  const customersData = useCustomers();
  const accountsData = useAccounts();
  const ordersData = useOrders();
  const budgetsData = useBudgets();

  // Show loading state if essential data is still loading
  if (isInitialDataLoading) {
    return <InitialDataLoadingState />;
  }

  // Show error state if loading essential data failed
  if (hasError || initialDataError) {
    return (
      <InitialDataErrorState 
        errorMessage={errorMessage || (initialDataError?.message || "Ocorreu um erro desconhecido")}
        isRetrying={isRetrying}
        onRetry={retryInitialDataLoad}
        retryCount={retryCount}
      />
    );
  }

  try {
    const { 
      products, 
      addProduct, 
      updateProduct, 
      deleteProduct, 
      findProductById,
      loadProducts,
      isLoading: productsQueryLoading
    } = productsData;

    const {
      customers,
      addCustomer: originalAddCustomer,
      updateCustomer,
      deleteCustomer,
      findCustomerById,
      fetchCustomers,
      isLoading: customersQueryLoading
    } = customersData;

    // Wrap addCustomer to automatically refresh the customers list
    const addCustomer = async (...args: Parameters<typeof originalAddCustomer>) => {
      const result = await originalAddCustomer(...args);
      // Immediately fetch customers after adding one to ensure the list is up-to-date
      if (result) {
        await enhancedLoadCustomers(fetchCustomers);
      }
      return result;
    };

    const {
      accounts,
      getAccountForCustomer,
      addPaymentToAccount,
      addItemToAccount
    } = accountsData;

    const {
      orders,
      loadOrders: originalLoadOrders,
      addOrder,
      updateOrder,
      deleteOrder,
      filterOrdersByPeriod
    } = ordersData;

    const {
      budgets,
      loadBudgets: originalLoadBudgets,
      addBudget,
      updateBudget,
      deleteBudget,
    } = budgetsData;

    const value = createDataContextValue(
      // Data
      products.length > 0 ? products : initialProducts,
      customers.length > 0 ? customers : initialCustomers,
      accounts,
      orders,
      budgets,
      
      // Loading states
      {
        isInitialDataLoading,
        isOrdersLoading,
        isBudgetsLoading,
        isAccountsLoading,
        isProductsLoading: isProductsLoading || productsQueryLoading,
        isCustomersLoading: isCustomersLoading || customersQueryLoading,
      },
      
      // Functions
      {
        addProduct,
        updateProduct,
        deleteProduct,
        addCustomer, // Using our wrapped version that auto-refreshes
        updateCustomer,
        deleteCustomer,
        loadOrders: () => loadOrdersWithState(originalLoadOrders),
        loadBudgets: () => loadBudgetsWithState(originalLoadBudgets),
        loadProducts: () => enhancedLoadProducts(loadProducts),
        fetchCustomers: () => enhancedLoadCustomers(fetchCustomers),
        addPaymentToAccount,
        addItemToAccount,
        getAccountForCustomer,
        findProductById,
        findCustomerById,
        addOrder,
        updateOrder,
        deleteOrder,
        filterOrdersByPeriod,
        addBudget,
        updateBudget,
        deleteBudget,
      }
    );
    
    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
    
  } catch (error) {
    // If any of the hooks fail, provide a fallback context
    console.error("Error initializing data hooks:", error);
    
    // Show toast notification about the error
    toast.error("Erro ao inicializar os dados", {
      description: "Por favor, tente fazer login novamente"
    });
    
    // Return error UI
    return <InitializationErrorState error={error instanceof Error ? error : new Error("Erro desconhecido")} />;
  }
};

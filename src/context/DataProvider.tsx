
import React, { useState, useCallback, useEffect } from "react";
import { AuthProvider } from "./AuthProvider";
import { AuthenticatedDataProvider } from "./AuthenticatedDataProvider";
import { DataContext } from "./DataContext";
import { useLocation } from "react-router-dom";

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const location = useLocation();
  
  const handleAuthStateChange = useCallback((isAuth: boolean) => {
    console.log("DataProvider: Atualizando estado de autenticação para:", isAuth ? "Autenticado" : "Não autenticado");
    setIsAuthenticated(isAuth);
    setIsAuthChecked(true);
  }, []);
  
  // Public routes that don't require authentication
  const isPublicRoute = location.pathname === '/auth';
  
  // If we're on a public route, provide a minimal context
  if (isPublicRoute) {
    // Provide empty context for public routes
    const emptyContext = {
      products: [],
      customers: [],
      accounts: [],
      orders: [],
      budgets: [],
      isInitialDataLoading: false,
      isOrdersLoading: false,
      isBudgetsLoading: false,
      isAccountsLoading: false,
      addProduct: async () => null,
      updateProduct: async () => null,
      deleteProduct: async () => false,
      addCustomer: async () => null,
      updateCustomer: async () => null,
      deleteCustomer: async () => false,
      loadOrders: async () => [],
      loadBudgets: async () => {},
      loadProducts: async () => [],
      fetchCustomers: async () => {},
      addPaymentToAccount: () => {},
      addItemToAccount: () => {},
      getAccountForCustomer: () => undefined,
      findProductById: () => undefined,
      findCustomerById: () => undefined,
      addOrder: async () => null,
      updateOrder: async () => false,
      deleteOrder: async () => false,
      filterOrdersByPeriod: () => [],
      addBudget: async () => false,
      updateBudget: async () => false,
      deleteBudget: async () => false,
    };
    
    return (
      <AuthProvider onAuthenticated={handleAuthStateChange}>
        <DataContext.Provider value={emptyContext}>
          {children}
        </DataContext.Provider>
      </AuthProvider>
    );
  }
  
  // For protected routes
  return (
    <AuthProvider onAuthenticated={handleAuthStateChange}>
      {isAuthChecked && (
        isAuthenticated 
          ? <AuthenticatedDataProvider>{children}</AuthenticatedDataProvider>
          : <DataContext.Provider value={{
              products: [],
              customers: [],
              accounts: [],
              orders: [],
              budgets: [],
              isInitialDataLoading: false,
              isOrdersLoading: false,
              isBudgetsLoading: false,
              isAccountsLoading: false,
              addProduct: async () => null,
              updateProduct: async () => null,
              deleteProduct: async () => false,
              addCustomer: async () => null,
              updateCustomer: async () => null,
              deleteCustomer: async () => false,
              loadOrders: async () => [],
              loadBudgets: async () => {},
              loadProducts: async () => [],
              fetchCustomers: async () => {},
              addPaymentToAccount: () => {},
              addItemToAccount: () => {},
              getAccountForCustomer: () => undefined,
              findProductById: () => undefined,
              findCustomerById: () => undefined,
              addOrder: async () => null,
              updateOrder: async () => false,
              deleteOrder: async () => false,
              filterOrdersByPeriod: () => [],
              addBudget: async () => false,
              updateBudget: async () => false,
              deleteBudget: async () => false,
            }}>
              {children}
            </DataContext.Provider>
      )}
    </AuthProvider>
  );
};

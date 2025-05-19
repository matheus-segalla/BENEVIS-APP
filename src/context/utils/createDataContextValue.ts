
import type { DataContextType } from "@/types/context";

export const createDataContextValue = (
  products: any[], 
  customers: any[], 
  accounts: any[], 
  orders: any[], 
  budgets: any[],
  loadingStates: {
    isInitialDataLoading: boolean,
    isOrdersLoading: boolean,
    isBudgetsLoading: boolean,
    isAccountsLoading: boolean,
    isProductsLoading?: boolean,
    isCustomersLoading?: boolean,
  },
  functions: {
    addProduct: any,
    updateProduct: any,
    deleteProduct: any,
    addCustomer: any,
    updateCustomer: any,
    deleteCustomer: any,
    loadOrders: any,
    loadBudgets: any,
    loadProducts: any,
    fetchCustomers: any,
    addPaymentToAccount: any,
    addItemToAccount: any,
    getAccountForCustomer: any,
    findProductById: any,
    findCustomerById: any,
    addOrder: any,
    updateOrder: any,
    deleteOrder: any,
    filterOrdersByPeriod: any,
    addBudget: any,
    updateBudget: any,
    deleteBudget: any,
  }
): DataContextType => {
  return {
    // Data
    products,
    customers,
    accounts,
    orders,
    budgets,
    
    // Loading states
    ...loadingStates,
    
    // Essential data functions
    ...functions
  };
};

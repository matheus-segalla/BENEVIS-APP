
import React, { createContext, useContext } from "react";
import type { DataContextType } from "@/types/context";
import { useInitialLoad } from "@/hooks/useInitialLoad";
import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useAccounts } from "@/hooks/useAccounts";
import { useOrders } from "@/hooks/useOrders";
import { useBudgets } from "@/hooks/useBudgets";
import { useReceipts } from "@/hooks/useReceipts";

export const DataContext = createContext<DataContextType>({
  products: [],
  customers: [],
  accounts: [],
  orders: [],
  budgets: [],
  
  isInitialDataLoading: true,
  isOrdersLoading: false,
  isBudgetsLoading: false,
  isAccountsLoading: false,
  isReceiptsLoading: false,
  
  addProduct: async () => null,
  updateProduct: async () => null,
  deleteProduct: async () => false,
  addCustomer: async () => null,
  updateCustomer: async () => null,
  deleteCustomer: async () => false,
  
  loadOrders: async () => [],
  loadBudgets: async () => {},
  loadProducts: async () => [],
  loadReceipts: async () => [],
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
  
  // Novas funções de recibos
  addReceipt: async () => null,
  updateReceipt: async () => false,
  deleteReceipt: async () => false,
  filterReceiptsByPeriod: () => [],
});

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const { dataLoaded, isLoading: isInitialDataLoading } = useInitialLoad();
  const { 
    products, isLoading: isProductsLoading, findProductById,
    addProduct, updateProduct, deleteProduct, loadProducts 
  } = useProducts();
  const { 
    customers, isLoading: isCustomersLoading, findCustomerById,
    addCustomer, updateCustomer, deleteCustomer, fetchCustomers 
  } = useCustomers();
  const { 
    accounts, isLoading: isAccountsLoading, getAccountForCustomer,
    addPaymentToAccount, addItemToAccount 
  } = useAccounts();
  const { 
    orders, loadOrders, isLoading: isOrdersLoading, 
    addOrder, updateOrder, deleteOrder, filterOrdersByPeriod 
  } = useOrders();
  const { 
    budgets, loadBudgets, isLoading: isBudgetsLoading, 
    addBudget, updateBudget, deleteBudget 
  } = useBudgets();
  const { 
    receipts, loadReceipts, isLoading: isReceiptsLoading, 
    addReceipt, updateReceipt, deleteReceipt, filterReceiptsByPeriod 
  } = useReceipts();

  const value: DataContextType = {
    products,
    customers,
    accounts,
    orders,
    budgets,
    receipts,
    
    isInitialDataLoading,
    isProductsLoading,
    isCustomersLoading,
    isOrdersLoading,
    isBudgetsLoading,
    isAccountsLoading,
    isReceiptsLoading,
    
    addProduct,
    updateProduct,
    deleteProduct,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    
    loadOrders,
    loadBudgets,
    loadProducts,
    fetchCustomers,
    loadReceipts,
    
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
    
    addReceipt,
    updateReceipt,
    deleteReceipt,
    filterReceiptsByPeriod,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

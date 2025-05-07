
import React, { createContext, useContext, useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useAccounts } from "@/hooks/useAccounts";
import { useOrders } from "@/hooks/useOrders";
import { useBudgets } from "@/hooks/useBudgets";
import type { Product, Customer, CustomerAccount, AccountItem } from "@/types/models";
import type { Order, OrderItem } from "@/types/orders";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useInitialLoad } from "@/hooks/useInitialLoad";

type DataContextType = {
  products: Product[];
  customers: Customer[];
  accounts: CustomerAccount[];
  orders: Order[];
  budgets: Budget[];
  
  // Loading states
  isInitialDataLoading: boolean;
  isOrdersLoading: boolean;
  isBudgetsLoading: boolean;
  isAccountsLoading: boolean;
  
  // Essential data functions
  addProduct: (product: Omit<Product, "id">) => Promise<Product | null>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<boolean>;
  addCustomer: (customer: Omit<Customer, "id">) => Promise<Customer | null>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<Customer | null>;
  deleteCustomer: (id: string) => Promise<boolean>;
  
  // On-demand loading functions
  loadOrders: () => Promise<Order[] | void>;
  loadBudgets: () => Promise<void>;
  loadProducts: () => Promise<Product[]>; // Updated return type to match implementation
  fetchCustomers: () => Promise<void>;
  
  // Utility functions
  addPaymentToAccount: (customerId: string, amount: number) => void;
  addItemToAccount: (customerId: string, item: Omit<AccountItem, "id">) => void;
  getAccountForCustomer: (customerId: string) => CustomerAccount | undefined;
  findProductById: (id: string) => Product | undefined;
  findCustomerById: (id: string) => Customer | undefined;
  addOrder: (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<Order | null>;
  updateOrder: (orderId: string, order: Partial<Order>, items: OrderItem[]) => Promise<boolean>;
  deleteOrder: (id: string) => Promise<boolean>;
  filterOrdersByPeriod: (period: 'today' | 'recent' | 'all') => Order[];
  
  // Budget functionality
  addBudget: (
    budget: {
      customer_name: string;
      customer_phone: string;
      customer_address: string;
      order_date: Date;
      validity_date: Date;
      observations?: string;
    }, 
    items: DraftBudgetItem[], 
    total: number
  ) => Promise<boolean>;
  updateBudget: (budgetId: string, budget: Partial<Budget>, items: BudgetItem[]) => Promise<boolean>;
  deleteBudget: (id: string) => Promise<boolean>;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
    addCustomer,
    updateCustomer,
    deleteCustomer,
    findCustomerById,
    fetchCustomers
  } = useCustomers();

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
    addCustomer,
    updateCustomer,
    deleteCustomer,
    
    // On-demand loading
    loadOrders: loadOrdersWithState,
    loadBudgets: loadBudgetsWithState,
    loadProducts,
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

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};

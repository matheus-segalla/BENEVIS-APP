
import React, { createContext, useContext, useEffect } from "react";
import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useAccounts } from "@/hooks/useAccounts";
import { useOrders } from "@/hooks/useOrders";
import { useBudgets } from "@/hooks/useBudgets";
import { setupAccountProcedures } from "@/utils/setupAccountProcedures";
import type { Product, Customer, CustomerAccount, AccountItem } from "@/types/models";
import type { Order, OrderItem } from "@/types/orders";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";

type DataContextType = {
  products: Product[];
  customers: Customer[];
  accounts: CustomerAccount[];
  orders: Order[];
  budgets: Budget[];
  
  addProduct: (product: Omit<Product, "id">) => Promise<Product | null>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<boolean>;
  addCustomer: (customer: Omit<Customer, "id">) => Promise<Customer | null>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<Customer | null>;
  deleteCustomer: (id: string) => Promise<boolean>;
  addPaymentToAccount: (customerId: string, amount: number) => void;
  addItemToAccount: (customerId: string, item: Omit<AccountItem, "id" | "date">) => void;
  getAccountForCustomer: (customerId: string) => CustomerAccount | undefined;
  findProductById: (id: string) => Product | undefined;
  findCustomerById: (id: string) => Customer | undefined;
  addOrder: (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<Order | null>;
  updateOrder: (orderId: string, order: Partial<Order>, items: OrderItem[]) => Promise<boolean>;
  deleteOrder: (id: string) => Promise<boolean>;
  loadOrders: () => Promise<Order[] | void>;  // Updated return type to match useLoadOrders
  loadProducts: () => Promise<void>;
  loadAccounts: () => Promise<void>;
  fetchCustomers: () => Promise<void>;
  filterOrdersByPeriod: (period: 'today' | 'recent' | 'all') => Order[];
  
  // Budget functionality - updating the return type to match implementation
  loadBudgets: () => Promise<void>;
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
  ) => Promise<boolean>; // Changed from Promise<Budget | null> to Promise<boolean>
  updateBudget: (budgetId: string, budget: Partial<Budget>, items: BudgetItem[]) => Promise<boolean>;
  deleteBudget: (id: string) => Promise<boolean>;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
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
    addItemToAccount,
    loadAccounts
  } = useAccounts();

  const {
    orders,
    loadOrders,
    addOrder,
    updateOrder,
    deleteOrder,
    filterOrdersByPeriod
  } = useOrders();

  const {
    budgets,
    loadBudgets,
    addBudget,
    updateBudget,
    deleteBudget,
  } = useBudgets();

  useEffect(() => {
    const setup = async () => {
      await setupAccountProcedures();
      loadProducts();
      loadOrders();
      loadBudgets();
      loadAccounts();
      fetchCustomers();
    };
    
    setup();
  }, []);

  const value = {
    products,
    customers,
    accounts,
    orders,
    budgets,
    addProduct,
    updateProduct,
    deleteProduct,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addPaymentToAccount,
    addItemToAccount,
    getAccountForCustomer,
    findProductById,
    findCustomerById,
    addOrder,
    updateOrder,
    deleteOrder,
    loadOrders,
    loadProducts,
    loadAccounts,
    fetchCustomers,
    filterOrdersByPeriod,
    loadBudgets,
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

import React, { createContext, useContext, useEffect } from "react";
import { useProducts } from "@/hooks/useProducts";
import { useCustomers } from "@/hooks/useCustomers";
import { useAccounts } from "@/hooks/useAccounts";
import { useOrders } from "@/hooks/useOrders";
import type { Product, Customer, CustomerAccount, AccountItem } from "@/types/models";
import type { Order, OrderItem } from "@/types/orders";

type DataContextType = {
  products: Product[];
  customers: Customer[];
  accounts: CustomerAccount[];
  orders: Order[];
  
  addProduct: (product: Omit<Product, "id">) => Promise<Product | null>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<boolean>;
  addCustomer: (customer: Omit<Customer, "id">) => Promise<Customer | null>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<Customer | null>;
  deleteCustomer: (id: string) => Promise<boolean>;
  addPaymentToAccount: (customerId: string, amount: number) => void;
  addItemToAccount: (customerId: string, item: Omit<AccountItem, "id">) => void;
  getAccountForCustomer: (customerId: string) => CustomerAccount | undefined;
  findProductById: (id: string) => Product | undefined;
  findCustomerById: (id: string) => Customer | undefined;
  addOrder: (order: Omit<Order, "id">, items: Omit<OrderItem, "id" | "order_id">[]) => Promise<Order | null>;
  updateOrder: (orderId: string, order: Partial<Order>, items: OrderItem[]) => Promise<boolean>;
  deleteOrder: (id: string) => Promise<boolean>;
  loadOrders: () => Promise<void>;
  loadProducts: () => Promise<void>;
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
    findCustomerById
  } = useCustomers();

  const {
    accounts,
    getAccountForCustomer,
    addPaymentToAccount,
    addItemToAccount
  } = useAccounts();

  const {
    orders,
    loadOrders,
    addOrder,
    updateOrder,
    deleteOrder,
  } = useOrders();

  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  const value = {
    products,
    customers,
    accounts,
    orders,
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
    loadProducts, // <-- ADICIONE esta linha!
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

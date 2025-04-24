
import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "@/components/ui/sonner";

// Define types for our data models
export type Product = {
  id: string;
  name: string;
  unit: string;
  price: number;
};

export type Customer = {
  id: string;
  name: string;
  address: string;
  phone: string;
};

export type OrderItem = {
  id: string;
  productId: string;
  productName: string;
  unit: string;
  quantity: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  date: Date;
  customerId?: string;
  customerName?: string;
  customerAddress?: string;
  customerPhone?: string;
  items: OrderItem[];
  total: number;
};

export type AccountPayment = {
  id: string;
  date: Date;
  amount: number;
};

export type AccountItem = {
  id: string;
  date: Date;
  description: string;
  productId?: string;
  quantity?: number;
  amount: number;
  type: 'debit' | 'credit';
};

export type CustomerAccount = {
  id: string;
  customerId: string;
  balance: number;
  items: AccountItem[];
  payments: AccountPayment[];
};

type DataContextType = {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  accounts: CustomerAccount[];
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCustomer: (customer: Omit<Customer, "id">) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addOrder: (order: Omit<Order, "id">) => void;
  addPaymentToAccount: (customerId: string, amount: number) => void;
  addItemToAccount: (customerId: string, item: Omit<AccountItem, "id">) => void;
  getAccountForCustomer: (customerId: string) => CustomerAccount | undefined;
  findProductById: (id: string) => Product | undefined;
  findCustomerById: (id: string) => Customer | undefined;
};

// Create context
const DataContext = createContext<DataContextType | undefined>(undefined);

// Generate unique ID
const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

// Provider component
export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([
    { id: "p1", name: "Cimento Portland 50kg", unit: "saco", price: 35.90 },
    { id: "p2", name: "Tijolo 8 furos", unit: "unidade", price: 0.95 },
    { id: "p3", name: "Areia fina", unit: "m³", price: 120.00 },
    { id: "p4", name: "Brita nº 1", unit: "m³", price: 105.00 },
    { id: "p5", name: "Vergalhão 8mm", unit: "barra", price: 28.50 },
  ]);

  const [customers, setCustomers] = useState<Customer[]>([
    { id: "c1", name: "João da Silva", address: "Rua A, 123", phone: "(11) 98765-4321" },
    { id: "c2", name: "Construtora XYZ", address: "Av. Principal, 500", phone: "(11) 3333-4444" },
    { id: "c3", name: "Maria Souza", address: "Rua B, 456", phone: "(11) 98888-7777" },
  ]);

  const [orders, setOrders] = useState<Order[]>([]);

  const [accounts, setAccounts] = useState<CustomerAccount[]>([
    {
      id: "a1",
      customerId: "c1",
      balance: 350.00,
      items: [
        { id: "ai1", date: new Date(2023, 3, 15), description: "Compra inicial", amount: 500.00, type: "debit" },
        { id: "ai2", date: new Date(2023, 3, 20), description: "Pagamento parcial", amount: 150.00, type: "credit" },
      ],
      payments: [
        { id: "ap1", date: new Date(2023, 3, 20), amount: 150.00 },
      ]
    },
  ]);

  // Product CRUD
  const addProduct = (product: Omit<Product, "id">) => {
    const newProduct = { ...product, id: generateId() };
    setProducts([...products, newProduct]);
    toast.success("Produto adicionado com sucesso!");
  };

  const updateProduct = (id: string, productUpdate: Partial<Product>) => {
    setProducts(products.map(p => 
      p.id === id ? { ...p, ...productUpdate } : p
    ));
    toast.success("Produto atualizado com sucesso!");
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
    toast.success("Produto removido com sucesso!");
  };

  // Customer CRUD
  const addCustomer = (customer: Omit<Customer, "id">) => {
    const newCustomer = { ...customer, id: generateId() };
    setCustomers([...customers, newCustomer]);
    toast.success("Cliente adicionado com sucesso!");
    
    // Create account for new customer
    const newAccount: CustomerAccount = {
      id: generateId(),
      customerId: newCustomer.id,
      balance: 0,
      items: [],
      payments: []
    };
    
    setAccounts([...accounts, newAccount]);
  };

  const updateCustomer = (id: string, customerUpdate: Partial<Customer>) => {
    setCustomers(customers.map(c => 
      c.id === id ? { ...c, ...customerUpdate } : c
    ));
    toast.success("Cliente atualizado com sucesso!");
  };

  const deleteCustomer = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
    toast.success("Cliente removido com sucesso!");
  };

  // Order functions
  const addOrder = (orderData: Omit<Order, "id">) => {
    const order = { ...orderData, id: generateId() };
    setOrders([...orders, order]);
    
    // If order has customer ID, add to their account
    if (order.customerId) {
      const accountItem: Omit<AccountItem, "id"> = {
        date: new Date(),
        description: `Pedido #${order.id}`,
        amount: order.total,
        type: 'debit'
      };
      
      addItemToAccount(order.customerId, accountItem);
    }
    
    toast.success("Pedido criado com sucesso!");
  };

  // Account functions
  const getAccountForCustomer = (customerId: string) => {
    return accounts.find(a => a.customerId === customerId);
  };

  const addPaymentToAccount = (customerId: string, amount: number) => {
    setAccounts(accounts.map(account => {
      if (account.customerId === customerId) {
        // Add payment record
        const newPayment: AccountPayment = {
          id: generateId(),
          date: new Date(),
          amount
        };
        
        // Add payment item
        const newItem: AccountItem = {
          id: generateId(),
          date: new Date(),
          description: "Pagamento recebido",
          amount,
          type: 'credit'
        };
        
        // Update balance
        const newBalance = account.balance - amount;
        
        return {
          ...account,
          balance: newBalance,
          items: [...account.items, newItem],
          payments: [...account.payments, newPayment]
        };
      }
      return account;
    }));
    
    toast.success("Pagamento registrado com sucesso!");
  };

  const addItemToAccount = (customerId: string, item: Omit<AccountItem, "id">) => {
    const existingAccount = accounts.find(a => a.customerId === customerId);
    
    if (existingAccount) {
      // Update existing account
      setAccounts(accounts.map(account => {
        if (account.customerId === customerId) {
          const newItem = { ...item, id: generateId() };
          const newBalance = item.type === 'debit' 
            ? account.balance + item.amount 
            : account.balance - item.amount;
          
          return {
            ...account,
            balance: newBalance,
            items: [...account.items, newItem]
          };
        }
        return account;
      }));
    } else {
      // Create new account
      const newItem = { ...item, id: generateId() };
      const newAccount: CustomerAccount = {
        id: generateId(),
        customerId,
        balance: item.type === 'debit' ? item.amount : -item.amount,
        items: [newItem],
        payments: []
      };
      
      setAccounts([...accounts, newAccount]);
    }
    
    toast.success("Item adicionado à conta do cliente!");
  };

  // Helper functions
  const findProductById = (id: string) => {
    return products.find(p => p.id === id);
  };

  const findCustomerById = (id: string) => {
    return customers.find(c => c.id === id);
  };

  const value = {
    products,
    customers,
    orders,
    accounts,
    addProduct,
    updateProduct,
    deleteProduct,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addOrder,
    addPaymentToAccount,
    addItemToAccount,
    getAccountForCustomer,
    findProductById,
    findCustomerById,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

// Custom hook to use the data context
export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};

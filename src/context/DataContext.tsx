import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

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
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [accounts, setAccounts] = useState<CustomerAccount[]>([]);

  // Load products from Supabase
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('name');

        if (error) {
          console.error('Error loading products:', error);
          toast.error('Erro ao carregar produtos');
          return;
        }

        if (data) {
          setProducts(data);
        }
      } catch (error) {
        console.error('Error loading products:', error);
        toast.error('Erro ao carregar produtos');
      }
    };

    loadProducts();
  }, []);

  // Product CRUD operations with Supabase
  const addProduct = async (product: Omit<Product, "id">) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single();

      if (error) {
        console.error('Error adding product:', error);
        toast.error('Erro ao adicionar produto');
        return;
      }

      if (data) {
        setProducts([...products, data]);
        toast.success("Produto adicionado com sucesso!");
      }
    } catch (error) {
      console.error('Error adding product:', error);
      toast.error('Erro ao adicionar produto');
    }
  };

  const updateProduct = async (id: string, productUpdate: Partial<Product>) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .update(productUpdate)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating product:', error);
        toast.error('Erro ao atualizar produto');
        return;
      }

      if (data) {
        setProducts(products.map(p => p.id === id ? data : p));
        toast.success("Produto atualizado com sucesso!");
      }
    } catch (error) {
      console.error('Error updating product:', error);
      toast.error('Erro ao atualizar produto');
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting product:', error);
        toast.error('Erro ao remover produto');
        return;
      }

      setProducts(products.filter(p => p.id !== id));
      toast.success("Produto removido com sucesso!");
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error('Erro ao remover produto');
    }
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

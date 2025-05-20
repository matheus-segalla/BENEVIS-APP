
import type { Product } from "./models";
import type { Customer } from "./models";
import type { Account, CustomerAccount } from "./accounts";
import type { Order, OrderItem } from "./orders";
import type { Budget, BudgetItem, DraftBudgetItem } from "./budget";

export type DataContextType = {
  // Data states
  products: Product[];
  customers: Customer[];
  accounts: CustomerAccount[]; // Updated to CustomerAccount[] to match implementation
  orders: Order[];
  budgets: Budget[];
  
  // Loading states
  isInitialDataLoading: boolean;
  isOrdersLoading: boolean;
  isBudgetsLoading: boolean;
  isAccountsLoading: boolean;
  
  // Product functions
  loadProducts: () => Promise<Product[]>;
  addProduct: (product: Omit<Product, "id">) => Promise<Product | null>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<Product | null>;
  deleteProduct: (productId: string) => Promise<boolean>;
  findProductById: (productId: string) => Product | undefined;
  
  // Customer functions
  fetchCustomers: () => Promise<Customer[]>;
  addCustomer: (customer: Omit<Customer, "id">) => Promise<Customer | null>;
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<Customer | null>;
  deleteCustomer: (customerId: string) => Promise<boolean>;
  findCustomerById: (customerId: string) => Customer | undefined;
  
  // Account functions
  getAccountForCustomer: (customerId: string) => CustomerAccount | undefined;
  addPaymentToAccount: (accountId: string, amount: number) => Promise<boolean>;
  addItemToAccount: (
    customerId: string,
    description: string,
    amount: number,
    type: 'debit' | 'credit',
    productId?: string,
    quantity?: number,
    unitPrice?: number,
    retiradaPor?: string,
  ) => Promise<boolean>;
  
  // Order functions
  loadOrders: () => Promise<Order[]>;
  addOrder: (orderData: any, items: any[]) => Promise<Order | null>;
  updateOrder: (orderId: string, orderData: Partial<Order>, items: OrderItem[]) => Promise<boolean>;
  deleteOrder: (orderId: string) => Promise<boolean>;
  filterOrdersByPeriod: (startDate: Date, endDate: Date) => Order[];
  
  // Budget functions
  loadBudgets: () => Promise<void>;
  addBudget: (budget: any, items?: any[], total?: number) => Promise<Budget | null>;
  updateBudget: (budgetId: string, budget: any, items?: any[]) => Promise<boolean>;
  deleteBudget: (budgetId: string) => Promise<boolean>;
  
  // New data refresh function
  refreshAllData: () => Promise<boolean>;
};

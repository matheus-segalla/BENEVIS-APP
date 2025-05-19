
import type { Product, Customer, CustomerAccount } from "@/types/models";
import type { Order, OrderItem } from "@/types/orders";
import type { Budget, BudgetItem, DraftBudgetItem } from "@/types/budget";
import type { AccountItem } from "@/types/accounts";

export type DataContextType = {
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
  isProductsLoading?: boolean; // New loading state
  isCustomersLoading?: boolean; // New loading state
  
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
  loadProducts: () => Promise<Product[]>;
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


// Define the basic account item
export type AccountItem = {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  retirada_por?: string;
  retirada_em?: string;
};

// This is the standard Account type used by most components
export type Account = {
  id: string;
  customer_id: string;
  balance: number;
  total_abatido: number;
  created_at: string;
};

// CustomerAccount type for internal use, which includes items and payments
// This is a more detailed version of Account with additional client-side properties
export type CustomerAccount = {
  id: string;
  customerId: string;  // This matches the camelCase pattern used elsewhere
  customer_id: string; // Keep the original field name for database compatibility
  balance: number;
  total_abatido: number;
  created_at: string;
  items: AccountItem[];
  payments: { id: string; date: Date; amount: number; }[];
};

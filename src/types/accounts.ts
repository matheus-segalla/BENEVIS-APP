
export type AccountItem = {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  retirada_por?: string;
  retirada_em?: string;
};

export type Account = {
  id: string;
  customer_id: string;
  balance: number;
  total_abatido: number;
  created_at: string;
};

// CustomerAccount type for internal use, which includes items and payments
export type CustomerAccount = {
  id: string;
  customerId: string;  // This matches the camelCase pattern used elsewhere
  balance: number;
  items: AccountItem[];
  payments: { id: string; date: Date; amount: number; }[];
};

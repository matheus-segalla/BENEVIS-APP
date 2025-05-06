

export type Product = {
  id: string;
  name: string;
  unit: string;
  price: number;
  category: string;
  image_url?: string | null;
};

export type Customer = {
  id: string;
  name: string;
  address: string;
  phone: string;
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
  total_abatido: number;
  items: AccountItem[];
  payments: AccountPayment[];
};

// Supabase return types for RPC functions
export interface AccountItemReturn {
  id: string;
  account_id: string;
  description: string;
  amount: number;
  type: 'debit' | 'credit';
  product_id?: string;
  quantity?: number;
  unit_price?: number;
  retirada_por?: string;
  retirada_em?: string;
  created_at: string;
}

export interface AccountPaymentReturn {
  id: string;
  account_id: string;
  valor_pago: number;
  data_pagamento: string;
}

export interface DatabaseAccount {
  id: string;
  customer_id: string;
  balance: number;
  total_abatido: number;
  created_at: string;
}


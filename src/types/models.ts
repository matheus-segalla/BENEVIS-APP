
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
  unit_price?: number;
  amount: number;
  type: 'debit' | 'credit';
  retirada_por?: string;
  retirada_em?: Date;
};

export type CustomerAccount = {
  id: string;
  customerId: string;
  balance: number;
  total_abatido: number;
  items: AccountItem[];
  payments: AccountPayment[];
};

// Definindo interfaces para os retornos das funções RPC do Supabase
export interface AccountItemReturn {
  id: string;
  created_at: string;
  description: string;
  product_id: string | null;
  quantity: number | null;
  unit_price: number | null;
  amount: number;
  type: 'debit' | 'credit';
  retirada_por: string | null;
  retirada_em: string | null;
}

export interface AccountPaymentReturn {
  id: string;
  data_pagamento: string;
  valor_pago: number;
}


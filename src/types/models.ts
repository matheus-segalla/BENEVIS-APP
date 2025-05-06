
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
  total_abatido?: number;
  items: AccountItem[];
  payments: AccountPayment[];
};

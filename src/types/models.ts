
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

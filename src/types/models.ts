
import { AccountItem as ImportedAccountItem } from "./accounts";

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

// We're keeping this for backwards compatibility
// But prefer using the one from accounts.ts in new code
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
  items: ImportedAccountItem[];
  payments: AccountPayment[];
};

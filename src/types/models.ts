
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
  email?: string; // Added email field to match schema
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
  customer_id: string; // Added to match accounts.ts
  customerId: string;
  balance: number;
  total_abatido: number; // Added to match accounts.ts
  created_at: string; // Added to match accounts.ts
  items: ImportedAccountItem[];
  payments: AccountPayment[];
};

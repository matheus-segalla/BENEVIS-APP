
import { Customer, Product } from './models';

export type OrderItem = {
  id?: string;
  order_id?: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
  observation?: string;
};

export type Order = {
  id: string;
  customer_id?: string;
  customer?: {
    name: string;
    address: string;
    phone: string;
  };
  order_date: Date;
  total: number;
  items?: OrderItem[];
  observation?: string;
  seller?: "matheus" | "marcos" | "vinicius" | "alexandre" | null;
  isReceipt?: boolean; // New field to distinguish receipts from orders
};

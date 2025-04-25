
import { Customer, Product } from './models';

export type OrderItem = {
  id?: string;
  order_id?: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
};

export type Order = {
  id?: string;
  customer_id: string;
  order_date: string | Date;
  total: number;
  customer?: Customer;
  items?: OrderItem[];
};

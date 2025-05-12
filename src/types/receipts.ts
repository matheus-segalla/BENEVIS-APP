
import { Product } from './models';

export type ReceiptItem = {
  id?: string;
  receipt_id?: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: Product;
  observation?: string;
};

export type Receipt = {
  id: string;
  client_name?: string;
  client_address?: string;
  client_phone?: string;
  receipt_date: Date;
  total: number;
  items?: ReceiptItem[];
  observation?: string;
};

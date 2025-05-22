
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
  created_at?: Date;
};

export type Receipt = {
  id: string;
  client_name?: string;
  client_phone?: string;
  client_address?: string;
  receipt_date: Date;
  total: number;
  discount?: number;
  observation?: string;
  items?: ReceiptItem[];
  created_at?: Date;
  seller?: 'matheus' | 'marcos' | 'vinicius' | 'alexandre' | null;
};

export type NewReceipt = Omit<Receipt, 'id' | 'created_at'>;

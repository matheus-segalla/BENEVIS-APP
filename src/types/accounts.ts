
export type AccountItem = {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  retirada_por?: string;
  retirada_em?: string;
};

export type Account = {
  id: string;
  customer_id: string;
  balance: number;
  total_abatido: number;
  created_at: string;
};

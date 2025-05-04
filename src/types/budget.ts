
export type Budget = {
    id: string;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    order_date: Date;
    validity_date: Date;
    observations?: string;
    total: number;
    created_at: string;
    items?: BudgetItem[];
  };
  
  export type BudgetItem = {
    id: string;
    budget_id: string;
    product_id: string;
    quantity: number;
    unit_price: number;
    created_at: string;
    observation?: string;
  };
  
  export type DraftBudgetItem = {
    product_id: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
    observation?: string;
  };
  
  export type BudgetData = {
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    order_date: Date | string;
    validity_date: Date | string;
    observations?: string;
  };

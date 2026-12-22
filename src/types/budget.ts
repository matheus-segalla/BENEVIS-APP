
import { SellerType } from "@/components/shared/SellerSelect";

export type Budget = {
    id: string;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    order_date: Date;
    validity_date: Date;
    observations?: string;
    seller?: SellerType;
    total: number;
    created_at: string;
    status?: "aberto" | "convertido";
    converted_order_id?: string | null;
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
  
  export type BudgetData = Omit<Budget, "id" | "total" | "created_at" | "items">;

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
    items?: BudgetItem[]; // ✅ Corrigido
};

export type BudgetItem = {
    id: string;
    budget_id: string;
    product_id: string;
    quantity: number;
    unit_price: number;
    created_at: string;
};

export type BudgetData = Omit<Budget, "id" | "total" | "created_at" | "items">;

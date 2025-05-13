
import type { OrderItem } from "./orders";
import type { BudgetItem, DraftBudgetItem } from "./budget";

export type GenericItem = {
  id?: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  observation?: string;
};

// Make sure our type union has all the required properties
export type AnyItemType = OrderItem | BudgetItem | DraftBudgetItem | GenericItem;

export type SharedItemsTableProps = {
  items: AnyItemType[];
  getProductName: (productId: string) => string;
  getProductUnit?: (productId: string) => string;
  showActions?: boolean;
  onRemoveItem?: (index: number) => void;
  onUpdateItem?: (index: number, updates: Partial<GenericItem>) => void;
  className?: string; // Added className property to fix the error
};

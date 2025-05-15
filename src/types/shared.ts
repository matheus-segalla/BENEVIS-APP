
import { OrderItem } from './orders';
import { DraftBudgetItem } from './budget';

export type AnyItemType = OrderItem | DraftBudgetItem | any;

export type GenericItem = {
  id?: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal?: number;
  observation?: string;
};

export type SharedItemsTableProps = {
  items: AnyItemType[];
  getProductName: (productId: string) => string;
  getProductUnit?: (productId: string) => string;
  showActions?: boolean;
  onRemoveItem?: (index: number) => boolean | void;
  onUpdateItem?: (index: number, updates: Partial<GenericItem>) => void;
  className?: string;
  editable?: boolean;
};

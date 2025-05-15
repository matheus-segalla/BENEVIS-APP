
import React from "react";
import ItemsTable from "@/components/shared/ItemsTable";
import type { OrderItem } from "@/types/orders";
import type { Product } from "@/types/models";
import type { GenericItem } from "@/types/shared";

type OrderItemsListProps = {
  items: OrderItem[];
  products: Product[];
  onRemoveItem: (index: number) => boolean | void;
  onUpdateItem: (index: number, updates: Partial<OrderItem | GenericItem>) => void;
  compact?: boolean;
  isEditable?: boolean;
};

const OrderItemsList: React.FC<OrderItemsListProps> = ({
  items,
  products,
  onRemoveItem,
  onUpdateItem,
  compact = false,
  isEditable = true
}) => {
  const getProductName = (productId: string): string => {
    return products.find(p => p.id === productId)?.name || "Produto não encontrado";
  };
  
  const getProductUnit = (productId: string): string => {
    return products.find(p => p.id === productId)?.unit || "un";
  };

  // Handle removal and return true to maintain compatibility
  const handleRemoveItem = (index: number) => {
    const result = onRemoveItem(index);
    return result === undefined ? true : result;
  };

  return (
    <ItemsTable
      items={items}
      getProductName={getProductName}
      getProductUnit={getProductUnit}
      onRemoveItem={handleRemoveItem}
      onUpdateItem={(index, updates) => onUpdateItem(index, updates)}
      className="order-items-table"
      editable={isEditable}
    />
  );
};

export default OrderItemsList;

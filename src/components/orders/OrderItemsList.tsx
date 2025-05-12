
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
};

const OrderItemsList: React.FC<OrderItemsListProps> = ({
  items,
  products,
  onRemoveItem,
  onUpdateItem,
  compact = false
}) => {
  const getProductName = (productId: string): string => {
    return products.find(p => p.id === productId)?.name || "Produto não encontrado";
  };
  
  const getProductUnit = (productId: string): string => {
    return products.find(p => p.id === productId)?.unit || "un";
  };

  // Handle removal and ensure we return a boolean
  const handleRemoveItem = (index: number): boolean => {
    console.log(`OrderItemsList: Removing item at index ${index}`);
    const result = onRemoveItem(index);
    return result === undefined ? true : !!result;
  };

  // Enhanced update handler with logging
  const handleUpdateItem = (index: number, updates: Partial<OrderItem | GenericItem>) => {
    console.log(`OrderItemsList: Updating item at index ${index} with:`, updates);
    onUpdateItem(index, updates);
  };

  return (
    <ItemsTable
      items={items}
      getProductName={getProductName}
      getProductUnit={getProductUnit}
      onRemoveItem={handleRemoveItem}
      onUpdateItem={handleUpdateItem}
      showActions={true}
    />
  );
};

export default OrderItemsList;

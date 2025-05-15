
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

  // Handle removal and return true to maintain compatibility
  const handleRemoveItem = (index: number) => {
    try {
      console.log("Removing item at index:", index);
      const result = onRemoveItem(index);
      return result === undefined ? true : result;
    } catch (error) {
      console.error("Error removing item:", error);
      return false;
    }
  };

  // Handle updating items with proper error handling
  const handleUpdateItem = (index: number, updates: Partial<OrderItem | GenericItem>) => {
    try {
      console.log("Updating item at index:", index, "with:", updates);
      onUpdateItem(index, updates);
    } catch (error) {
      console.error("Error updating item:", error);
    }
  };

  return (
    <ItemsTable
      items={items}
      getProductName={getProductName}
      getProductUnit={getProductUnit}
      onRemoveItem={handleRemoveItem}
      onUpdateItem={handleUpdateItem}
    />
  );
};

export default OrderItemsList;

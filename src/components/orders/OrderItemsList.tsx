
import React from "react";
import ItemsTable from "@/components/shared/ItemsTable";
import type { OrderItem } from "@/types/orders";
import type { Product } from "@/types/models";

type OrderItemsListProps = {
  items: OrderItem[];
  products: Product[];
  onRemoveItem: (index: number) => boolean | void;
  onUpdateItem: (index: number, updates: Partial<OrderItem>) => boolean | void;
  compact?: boolean;
  isEditable?: boolean;
  addItem?: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
};

const OrderItemsList: React.FC<OrderItemsListProps> = ({
  items,
  products,
  onRemoveItem,
  onUpdateItem,
  compact = false,
  isEditable = true,
  addItem
}) => {
  // Função para obter o nome do produto pelo ID
  const getProductName = (productId: string): string => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };
  
  // Função para obter a unidade do produto pelo ID
  const getProductUnit = (productId: string): string => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit || "un" : "un";
  };

  // Função para lidar com a remoção de itens
  const handleRemoveItem = (index: number) => {
    console.log("OrderItemsList: Removendo item do índice", index);
    const result = onRemoveItem(index);
    return result === undefined ? true : result;
  };

  return (
    <div className={items.length === 0 ? "hidden" : ""}>
      <ItemsTable
        items={items}
        getProductName={getProductName}
        getProductUnit={getProductUnit}
        onRemoveItem={handleRemoveItem}
        onUpdateItem={onUpdateItem}
        className="order-items-table"
        editable={isEditable}
      />
    </div>
  );
};

export default OrderItemsList;

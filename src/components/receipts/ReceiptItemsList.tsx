
import React from "react";
import { Product } from "@/types/models";
import { ReceiptItem } from "@/types/receipts";
import ItemsTable from "@/components/shared/ItemsTable";
import type { GenericItem } from "@/types/shared";

type ReceiptItemsListProps = {
  items: ReceiptItem[];
  products: Product[];
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, updates: Partial<ReceiptItem>) => void;
};

const ReceiptItemsList: React.FC<ReceiptItemsListProps> = ({
  items,
  products,
  onRemoveItem,
  onUpdateItem,
}) => {
  const getProductName = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    return product ? product.unit || "un" : "un";
  };

  return (
    <ItemsTable
      items={items}
      getProductName={getProductName}
      getProductUnit={getProductUnit}
      onRemoveItem={onRemoveItem}
      onUpdateItem={(index, updates) => onUpdateItem(index, updates as Partial<ReceiptItem>)}
    />
  );
};

export default ReceiptItemsList;

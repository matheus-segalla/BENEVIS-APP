
import React from "react";
import ItemsTable from "@/components/shared/ItemsTable";
import type { DraftBudgetItem } from "@/types/budget";
import type { Product } from "@/types/models";

type BudgetItemsListProps = {
  items: DraftBudgetItem[];
  products: Product[];
  onRemoveItem: (index: number) => void;
  onUpdateItem: (index: number, updated: Partial<DraftBudgetItem>) => void;
};

const BudgetItemsList: React.FC<BudgetItemsListProps> = ({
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
      onUpdateItem={(index, updates) => onUpdateItem(index, updates)}
      className="budget-theme"
    />
  );
};

export default BudgetItemsList;


import React from "react";
import { Product } from "@/types/models";
import { ReceiptItem } from "@/types/receipts";
import ReceiptItemSelector from "../ReceiptItemSelector";
import ReceiptItemsList from "../ReceiptItemsList";

type ItemsSectionProps = {
  products: Product[];
  items: ReceiptItem[];
  onAddItem: (item: Omit<ReceiptItem, "id">) => boolean;
  onRemoveItem: (index: number) => boolean;
  onUpdateItem: (index: number, updated: Partial<ReceiptItem>) => void;
};

const ItemsSection: React.FC<ItemsSectionProps> = ({
  products,
  items,
  onAddItem,
  onRemoveItem,
  onUpdateItem
}) => {
  return (
    <div className="space-y-4">
      <ReceiptItemSelector products={products} onAddItem={onAddItem} />
      
      <ReceiptItemsList 
        items={items} 
        products={products} 
        onRemoveItem={onRemoveItem} 
        onUpdateItem={onUpdateItem} 
      />
    </div>
  );
};

export default ItemsSection;


import React from "react";
import { useData } from "@/context/DataContext";
import OrderItemSelector from "@/components/orders/OrderItemSelector";
import OrderItemsList from "@/components/orders/OrderItemsList";
import type { AccountItem } from "@/types/accounts";

type ProductSelectionFormProps = {
  items: AccountItem[];
  onAddItem: (item: Omit<AccountItem, "id">) => boolean;
  onRemoveItem: (index: number) => boolean;
  onUpdateItem: (index: number, updates: Partial<AccountItem>) => void;
  total: number;
};

const ProductSelectionForm: React.FC<ProductSelectionFormProps> = ({
  items,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  total
}) => {
  const { products } = useData();
  
  return (
    <div className="space-y-4">
      <OrderItemSelector 
        products={products} 
        onAddItem={onAddItem} 
      />
      
      <OrderItemsList 
        items={items} 
        products={products}
        onRemoveItem={onRemoveItem}
        onUpdateItem={onUpdateItem}
      />
      
      {items.length > 0 && (
        <div className="text-xl font-bold pt-2">
          Total: R$ {total.toFixed(2)}
        </div>
      )}
    </div>
  );
};

export default ProductSelectionForm;

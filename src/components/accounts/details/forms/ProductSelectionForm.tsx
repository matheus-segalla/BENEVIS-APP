
import React from "react";
import { useData } from "@/context/DataContext";
import OrderItemSelector from "@/components/orders/OrderItemSelector";
import OrderItemsList from "@/components/orders/OrderItemsList";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  
  const handlePickupPersonChange = (value: string) => {
    // Update all items with the same pickup person
    items.forEach((_, index) => {
      onUpdateItem(index, { retirada_por: value });
    });
  };
  
  return (
    <div className="space-y-4">
      <OrderItemSelector 
        products={products} 
        onAddItem={onAddItem} 
      />
      
      {items.length > 0 && (
        <div className="space-y-2">
          <Label htmlFor="retirada_por">Retirado por (opcional)</Label>
          <Input
            id="retirada_por"
            placeholder="Nome de quem retirou os produtos"
            value={items[0]?.retirada_por || ""}
            onChange={(e) => handlePickupPersonChange(e.target.value)}
          />
        </div>
      )}
      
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

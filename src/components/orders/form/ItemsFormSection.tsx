
import React from "react";
import OrderItemSelector from "../OrderItemSelector";
import OrderItemsList from "../OrderItemsList";
import { Badge } from "@/components/ui/badge";
import type { OrderItem } from "@/types/orders";
import type { Product } from "@/types/models";
import { Card } from "@/components/ui/card";

type ItemsFormSectionProps = {
  items: OrderItem[];
  products: Product[];
  addItem: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem: (index: number) => boolean;
  updateItem: (index: number, updates: Partial<OrderItem>) => boolean;
  onFormChange: () => void;
  hideItemsSelector?: boolean;
  total: number;
};

const ItemsFormSection: React.FC<ItemsFormSectionProps> = ({
  items,
  products,
  addItem,
  removeItem,
  updateItem,
  onFormChange,
  hideItemsSelector = false,
  total
}) => {
  // Function to handle item addition with form change notification
  const handleAddItem = (newItem: Omit<OrderItem, "id" | "order_id">) => {
    const result = addItem(newItem);
    if (result) {
      onFormChange();
    }
    return result;
  };

  // Function to handle item removal with form change notification
  const handleRemoveItem = (index: number) => {
    const result = removeItem(index);
    if (result) {
      onFormChange();
    }
    return result;
  };

  // Function to handle item updates with form change notification
  const handleUpdateItem = (index: number, updates: Partial<OrderItem>) => {
    const result = updateItem(index, updates);
    if (result) {
      onFormChange();
    }
    return result;
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {!hideItemsSelector && (
        <Card className="p-3.5 sm:p-4 shadow-sm border-orders-100">
          <OrderItemSelector
            products={products}
            onAddItem={handleAddItem}
          />
        </Card>
      )}

      <Card className="p-3.5 sm:p-4 shadow-sm border-orders-100">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3 sm:mb-4">
          <h4 className="text-base sm:text-lg font-semibold text-orders-800">
            Itens do Pedido
          </h4>
          <Badge variant="outline" className="border-orders-200 text-orders-800 bg-orders-50 tabular-nums">
            Total:{" "}
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(total)}
          </Badge>
        </div>

        <OrderItemsList
          items={items}
          products={products}
          onRemoveItem={handleRemoveItem}
          onUpdateItem={handleUpdateItem}
          isEditable={true}
        />
        
        {items.length === 0 && (
          <div className="text-center p-4 bg-orders-50/60 rounded-lg border border-orders-100">
            <p className="text-sm text-orders-700">Nenhum item adicionado ao pedido</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ItemsFormSection;

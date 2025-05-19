
import React from "react";
import OrderItemSelector from "../OrderItemSelector";
import OrderItemsList from "../OrderItemsList";
import { Badge } from "@/components/ui/badge";
import type { OrderItem } from "@/types/orders";
import type { Product } from "@/types/models";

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
    <>
      {!hideItemsSelector && (
        <div className="space-y-4 bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <OrderItemSelector
            products={products}
            onAddItem={handleAddItem}
          />
        </div>
      )}

      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold text-blue-700">
            Itens do Pedido
          </h4>
          <Badge variant="outline">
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
          <div className="text-center p-4 bg-gray-50 rounded-md">
            <p className="text-gray-500">Nenhum item adicionado ao pedido</p>
          </div>
        )}
      </div>
    </>
  );
};

export default ItemsFormSection;

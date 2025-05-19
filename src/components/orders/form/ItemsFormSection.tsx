
import React from "react";
import OrderItemSelector from "../OrderItemSelector";
import OrderItemsList from "../OrderItemsList";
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
};

const ItemsFormSection: React.FC<ItemsFormSectionProps> = ({
  items,
  products,
  addItem,
  removeItem,
  updateItem,
  onFormChange,
  hideItemsSelector = false
}) => {
  console.log("ItemsFormSection: Renderizando com", items.length, "itens");

  // Function to handle item addition with form change notification
  const handleAddItem = (newItem: Omit<OrderItem, "id" | "order_id">) => {
    console.log("ItemsFormSection: Adicionando novo item", newItem);
    const result = addItem(newItem);
    if (result) {
      onFormChange();
    }
    return result;
  };

  // Function to handle item removal with form change notification
  const handleRemoveItem = (index: number) => {
    console.log("ItemsFormSection: Removendo item do índice", index);
    const result = removeItem(index);
    if (result) {
      onFormChange();
    }
    return result;
  };

  // Function to handle item updates with form change notification
  const handleUpdateItem = (index: number, updates: Partial<OrderItem>) => {
    console.log("ItemsFormSection: Atualizando item no índice", index);
    const result = updateItem(index, updates);
    onFormChange();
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

      <div className="space-y-4 bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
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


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
  updateItem: (index: number, updates: Partial<OrderItem>) => void;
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
    onFormChange();
    return result;
  };

  // Function to handle item updates with form change notification
  const handleUpdateItem = (index: number, updates: Partial<OrderItem>) => {
    updateItem(index, updates);
    onFormChange();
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
      </div>
    </>
  );
};

export default ItemsFormSection;

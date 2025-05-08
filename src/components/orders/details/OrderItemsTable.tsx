
import React from "react";
import ReadOnlyItemsTable from "@/components/shared/ReadOnlyItemsTable";
import type { Order, OrderItem } from "@/types/orders";

type OrderItemsTableProps = {
  items: Order["items"];
  getProductName?: (productId: string) => string;
  getProductUnit?: (productId: string) => string;
};

const OrderItemsTable: React.FC<OrderItemsTableProps> = ({ 
  items, 
  getProductName = (id) => id,
  getProductUnit = () => "un"
}) => {
  return (
    <ReadOnlyItemsTable
      items={items || []}
      getProductName={getProductName}
      getProductUnit={getProductUnit}
    />
  );
};

export default OrderItemsTable;

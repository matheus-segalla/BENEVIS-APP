
import React from "react";
import ManageAccountItems from "../ManageAccountItems";
import type { Product } from "@/types/models";

type ManageProductsTabProps = {
  items: any[];
  account: any;
  onItemsChange: () => void;
  products: Product[];
};

const ManageProductsTab: React.FC<ManageProductsTabProps> = ({
  items,
  account,
  onItemsChange,
  products
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Gerenciar produtos da conta</h2>
      <ManageAccountItems 
        items={items}
        account={account}
        onItemsChange={onItemsChange}
        products={products}
      />
    </div>
  );
};

export default ManageProductsTab;

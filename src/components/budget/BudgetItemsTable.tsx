
import React from "react";
import ReadOnlyItemsTable from "@/components/shared/ReadOnlyItemsTable";
import type { BudgetItem } from "@/types/budget";

interface BudgetItemsTableProps {
  items: BudgetItem[];
  getProductName: (productId: string) => string;
  getProductUnit?: (productId: string) => string;
}

const BudgetItemsTable: React.FC<BudgetItemsTableProps> = ({ 
  items, 
  getProductName,
  getProductUnit = () => "un"
}) => {
  return (
    <ReadOnlyItemsTable
      items={items || []}
      getProductName={getProductName}
      getProductUnit={getProductUnit}
      className="budget-theme compact-table"
    />
  );
};

export default BudgetItemsTable;

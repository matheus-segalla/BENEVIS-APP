
import React, { useMemo } from "react";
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
  // Memoize the items to prevent unnecessary re-renders of the ReadOnlyItemsTable
  const validItems = useMemo(() => items || [], [items]);
  
  return (
    <ReadOnlyItemsTable
      items={validItems}
      getProductName={getProductName}
      getProductUnit={getProductUnit}
      className="budget-theme"
    />
  );
};

export default React.memo(BudgetItemsTable);

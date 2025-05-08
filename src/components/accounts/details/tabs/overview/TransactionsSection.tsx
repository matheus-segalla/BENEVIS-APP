
import React from "react";
import { AnimatedContainer } from "@/components/ui/animated-container";
import AccountItemsTable from "../../AccountItemsTable";

type TransactionsSectionProps = {
  items: any[];
  onEdit: (item: any) => void;
  onDelete: (item: any) => void;
};

const TransactionsSection: React.FC<TransactionsSectionProps> = ({ items, onEdit, onDelete }) => {
  return (
    <AnimatedContainer delay={300} className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Movimentações</h2>
      </div>
      <div className="bg-card rounded-lg border p-4">
        <AccountItemsTable 
          items={items}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </AnimatedContainer>
  );
};

export default TransactionsSection;

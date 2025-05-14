
import React from "react";
import ReceiptForm from "../ReceiptForm";
import type { Receipt, ReceiptItem } from "@/types/receipts";

type ReceiptDialogContentProps = {
  receipt?: Receipt;
  onSubmit: (formData: any, items: ReceiptItem[]) => void;
  isSubmitting: boolean;
  items?: ReceiptItem[];
  addItem?: (item: Omit<ReceiptItem, "id">) => boolean;
  removeItem?: (index: number) => boolean;
  updateItem?: (index: number, updated: Partial<ReceiptItem>) => void;
};

const ReceiptDialogContent: React.FC<ReceiptDialogContentProps> = ({
  receipt,
  onSubmit,
  isSubmitting,
  items = [],
  addItem = () => false,
  removeItem = () => false,
  updateItem = () => {},
}) => {
  return (
    <div className="flex-1 overflow-auto px-6 pb-6">
      <ReceiptForm
        receipt={receipt}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        hideSubmitButtons={true}
        items={items}
        onAddItem={addItem}
        onRemoveItem={removeItem}
        onUpdateItem={updateItem}
      />
    </div>
  );
};

export default ReceiptDialogContent;

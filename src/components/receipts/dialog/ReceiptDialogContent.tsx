
import React from "react";
import ReceiptForm from "../ReceiptForm";
import type { Receipt, ReceiptItem } from "@/types/receipts";

type ReceiptDialogContentProps = {
  receipt?: Receipt;
  onSubmit: (formData: any, items: ReceiptItem[]) => void;
  isSubmitting: boolean;
};

const ReceiptDialogContent: React.FC<ReceiptDialogContentProps> = ({
  receipt,
  onSubmit,
  isSubmitting,
}) => {
  return (
    <div className="flex-1 overflow-auto px-6 pb-6">
      <ReceiptForm
        receipt={receipt}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
        hideSubmitButtons={true}
      />
    </div>
  );
};

export default ReceiptDialogContent;


import React from "react";
import ReceiptFooter from "../ReceiptFooter";
import type { Receipt } from "@/types/receipts";

type ReceiptDialogFooterProps = {
  total: number;
  receipt?: Receipt;
  isSubmitting: boolean;
  discount?: number;
  onDiscountChange?: (value: number) => void;
};

const ReceiptDialogFooter: React.FC<ReceiptDialogFooterProps> = ({
  total,
  receipt,
  isSubmitting,
  discount = 0,
  onDiscountChange = () => {}
}) => {
  return (
    <div className="border-t p-6 bg-gradient-to-r from-receipt-50 to-orange-50 flex-shrink-0 shadow-inner">
      <ReceiptFooter 
        total={total} 
        receipt={receipt} 
        isSubmitting={isSubmitting} 
        discount={discount}
        onDiscountChange={onDiscountChange}
      />
    </div>
  );
};

export default ReceiptDialogFooter;

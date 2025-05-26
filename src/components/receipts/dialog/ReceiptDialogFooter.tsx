
import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import DiscountField from "../form/DiscountField";

type ReceiptDialogFooterProps = {
  total: number;
  isSubmitting: boolean;
  discount: number;
  onDiscountChange: (value: number) => void;
  onSubmit: (formData: any) => Promise<void>;
};

const ReceiptDialogFooter: React.FC<ReceiptDialogFooterProps> = ({
  total,
  isSubmitting,
  discount,
  onDiscountChange,
  onSubmit
}) => {
  const finalTotal = total - discount;

  const handleSubmit = () => {
    // Create receipt data with calculated total and discount
    const formData = {
      receipt_date: new Date(),
      total: finalTotal,
      discount: discount > 0 ? discount : undefined
    };
    
    onSubmit(formData);
  };

  return (
    <div className="border-t border-receipt-200 bg-gradient-to-r from-slate-50 to-receipt-50/70 p-4 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-inner">
      <div className="flex items-center gap-4">
        <div>
          {discount > 0 && (
            <div className="flex items-center gap-1 text-sm">
              <span className="text-receipt-600">Subtotal:</span>
              <span className="text-receipt-800">{formatCurrency(total)}</span>
            </div>
          )}
          
          <p className="font-medium text-receipt-800">
            Total: <span className="text-lg font-bold text-receipt-900">{formatCurrency(finalTotal)}</span>
          </p>
        </div>
        
        <DiscountField 
          discount={discount} 
          onDiscountChange={onDiscountChange} 
        />
      </div>
      
      <Button 
        variant="receipt"
        disabled={isSubmitting}
        onClick={handleSubmit}
        className="w-full sm:w-auto transition-colors duration-200"
      >
        {isSubmitting ? "Salvando..." : "Emitir Recibo"}
      </Button>
    </div>
  );
};

export default ReceiptDialogFooter;

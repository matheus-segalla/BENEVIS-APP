
import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { BadgePercent } from "lucide-react";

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
    <div className="border-t border-border bg-receipt-50/50 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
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
        
        <div className="flex items-center gap-1">
          <BadgePercent size={18} className="text-receipt-600" />
          <Input
            type="number"
            placeholder="Desconto"
            value={discount || ''}
            onChange={(e) => onDiscountChange(parseFloat(e.target.value) || 0)}
            className="w-24 h-8 text-sm border-receipt-200 focus-visible:ring-receipt-400"
            min="0"
            step="0.01"
          />
        </div>
      </div>
      
      <Button 
        variant="receipt"
        disabled={isSubmitting}
        onClick={handleSubmit}
        className="w-full sm:w-auto"
      >
        {isSubmitting ? "Salvando..." : "Emitir Recibo"}
      </Button>
    </div>
  );
};

export default ReceiptDialogFooter;

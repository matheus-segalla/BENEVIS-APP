
import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { Card } from "@/components/ui/card";
import DiscountField from "./form/DiscountField";

type ReceiptFooterProps = {
  total: number;
  receipt?: Receipt;
  isSubmitting?: boolean;
  discount?: number;
  onDiscountChange?: (value: number) => void;
};

const ReceiptFooter: React.FC<ReceiptFooterProps> = ({ 
  total, 
  receipt, 
  isSubmitting = false,
  discount = 0,
  onDiscountChange = () => {} 
}) => {
  const finalTotal = total - (discount || 0);
  
  return (
    <Card className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border-receipt-200 bg-gradient-to-r from-slate-50 to-receipt-50/70 shadow-inner">
      <div className="space-y-2">
        {discount > 0 && (
          <div className="flex items-center gap-1 text-sm">
            <span className="text-receipt-600">Subtotal:</span>
            <span className="text-receipt-800">{formatCurrency(total)}</span>
          </div>
        )}
        
        <div className="flex items-center gap-4">
          <div>
            <p className="font-medium text-receipt-800">
              Total: <span className="text-lg font-bold text-receipt-900">{formatCurrency(finalTotal)}</span>
            </p>
            {receipt?.id && (
              <p className="text-sm text-receipt-600">
                Recibo #{receipt.id.substring(0, 8)} - 
                {receipt.receipt_date && format(receipt.receipt_date, 'dd/MM/yyyy')}
              </p>
            )}
          </div>
          
          <DiscountField 
            discount={discount} 
            onDiscountChange={onDiscountChange} 
          />
        </div>
      </div>
      
      <Button 
        type="submit" 
        className="w-full sm:w-auto transition-colors duration-200"
        disabled={isSubmitting}
        variant="receipt"
      >
        {isSubmitting ? "Salvando..." : (receipt?.id ? "Atualizar Recibo" : "Emitir Recibo")}
      </Button>
    </Card>
  );
};

export default ReceiptFooter;


import React from "react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { format } from "date-fns";
import type { Receipt } from "@/types/receipts";
import { Card } from "@/components/ui/card";
import { BadgePercent } from "lucide-react";
import { Input } from "@/components/ui/input";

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
  
  const handleDiscountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onDiscountChange(value);
  };

  return (
    <Card className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border-receipt-100 bg-receipt-50/50">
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
          
          <div className="flex items-center gap-1">
            <BadgePercent size={18} className="text-receipt-600" />
            <Input
              type="number"
              placeholder="Desconto"
              value={discount || ''}
              onChange={handleDiscountChange}
              className="w-24 h-8 text-sm border-receipt-200 focus-visible:ring-receipt-400"
              min="0"
              step="0.01"
            />
          </div>
        </div>
      </div>
      
      <Button 
        type="submit" 
        className="w-full sm:w-auto"
        disabled={isSubmitting}
        variant="receipt"
      >
        {isSubmitting ? "Salvando..." : (receipt?.id ? "Atualizar Recibo" : "Emitir Recibo")}
      </Button>
    </Card>
  );
};

export default ReceiptFooter;


import React from "react";
import { DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type OrderDialogFooterProps = {
  total: number;
  isProcessingAction: boolean;
  discount: number;
  onDiscountChange: (value: number) => void;
  onSubmit: () => void; // Changed to accept a direct function
};

const OrderDialogFooter: React.FC<OrderDialogFooterProps> = ({
  total,
  isProcessingAction,
  discount,
  onDiscountChange,
  onSubmit
}) => {
  const finalTotal = Math.max(0, total - discount);
  
  return (
    <DialogFooter className="border-t p-4 flex flex-col sm:flex-row items-center gap-4 bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
      <div className="flex-1 flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-start sm:items-center">
        <div className="flex flex-col w-full sm:w-40">
          <Label htmlFor="discount" className="text-sm mb-1 text-purple-700">Desconto</Label>
          <Input
            id="discount"
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(e) => onDiscountChange(Number(e.target.value))}
            className="w-full border-2 border-purple-100 focus-visible:ring-purple-500"
          />
        </div>
        
        <div className="text-sm flex flex-col items-start">
          <span className="text-muted-foreground">Subtotal: {formatCurrency(total)}</span>
          {discount > 0 && (
            <span className="text-muted-foreground">Desconto: {formatCurrency(discount)}</span>
          )}
          <span className="font-bold text-base mt-1 text-purple-800">Total: {formatCurrency(finalTotal)}</span>
        </div>
      </div>
      
      <Button 
        type="button" 
        onClick={onSubmit} 
        disabled={isProcessingAction}
        className="min-w-[120px] bg-purple-600 hover:bg-purple-700"
      >
        {isProcessingAction ? "Salvando..." : "Salvar Pedido"}
      </Button>
    </DialogFooter>
  );
};

export default OrderDialogFooter;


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
  onSubmit: () => void;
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
    <DialogFooter className="border-t border-blue-200 p-4 flex flex-col sm:flex-row items-center gap-4 bg-gradient-to-r from-blue-50 to-blue-100 shadow-inner">
      {/* Left side - Order Total */}
      <div className="flex-1">
        <span className="font-bold text-xl text-blue-800">
          Total do pedido: {formatCurrency(finalTotal)}
        </span>
      </div>
      
      {/* Right side - Discount and Submit Button */}
      <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto items-start sm:items-center">
        <div className="flex flex-col w-full sm:w-40">
          <Label htmlFor="discount" className="text-sm mb-1 text-blue-700">Desconto</Label>
          <Input
            id="discount"
            type="number"
            min="0"
            step="0.01"
            value={discount}
            onChange={(e) => onDiscountChange(Number(e.target.value))}
            className="w-full border-2 border-blue-100 focus-visible:ring-blue-500"
          />
        </div>
        
        {discount > 0 && (
          <div className="text-sm flex flex-col items-start">
            <span className="text-blue-600">Subtotal: {formatCurrency(total)}</span>
            <span className="text-blue-600">Desconto: {formatCurrency(discount)}</span>
          </div>
        )}
        
        <Button 
          type="button" 
          onClick={onSubmit} 
          disabled={isProcessingAction}
          className="min-w-[120px] bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
        >
          {isProcessingAction ? "Salvando..." : "Salvar Pedido"}
        </Button>
      </div>
    </DialogFooter>
  );
};

export default OrderDialogFooter;

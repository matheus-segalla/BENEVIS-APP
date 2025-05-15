
import React from "react";
import type { Order } from "@/types/orders";
import { formatCurrency } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { BadgePercent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

type OrderDialogFooterProps = {
  total: number;
  order?: Order;
  isProcessingAction: boolean;
  discount: number;
  onDiscountChange: (value: number) => void;
  onSubmit: (formData: any) => Promise<void>;
};

const OrderDialogFooter: React.FC<OrderDialogFooterProps> = ({
  total,
  order,
  isProcessingAction,
  discount = 0,
  onDiscountChange,
  onSubmit
}) => {
  const finalTotal = total - discount;

  const handleSubmit = () => {
    // Create order data with calculated total and discount
    const formData = {
      order_date: new Date(),
      total: finalTotal,
      discount: discount > 0 ? discount : undefined
    };
    
    onSubmit(formData);
  };

  return (
    <div className="border-t p-6 bg-gradient-to-r from-gray-50 to-blue-50 flex-shrink-0 shadow-inner">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-2">
          {discount > 0 && (
            <div className="flex items-center gap-1 text-sm">
              <span className="text-gray-500">Subtotal:</span>
              <span>{formatCurrency(total)}</span>
            </div>
          )}
          
          <div className="flex items-center gap-4">
            <div>
              <p className="font-medium text-gray-500">
                Total: <span className="text-lg font-bold">{formatCurrency(finalTotal)}</span>
              </p>
              {discount > 0 && (
                <p className="text-sm text-green-600">
                  Desconto aplicado: {formatCurrency(discount)}
                </p>
              )}
              {order?.id && (
                <p className="text-sm text-muted-foreground">
                  Pedido #{order.id.substring(0, 8)} - 
                  {order.order_date && format(new Date(order.order_date), 'dd/MM/yyyy')}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-1">
              <BadgePercent size={18} className="text-blue-500" />
              <Input
                type="number"
                placeholder="Desconto R$"
                value={discount || ''}
                onChange={(e) => onDiscountChange(parseFloat(e.target.value) || 0)}
                className="w-24 h-8 text-sm"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </div>
        
        <Button 
          disabled={isProcessingAction}
          onClick={handleSubmit}
          className="w-full sm:w-auto"
        >
          {isProcessingAction ? "Salvando..." : (order?.id ? "Atualizar Pedido" : "Salvar Pedido")}
        </Button>
      </div>
    </div>
  );
};

export default OrderDialogFooter;

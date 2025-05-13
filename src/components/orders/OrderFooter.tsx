
import React from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { Order } from "@/types/orders";
import { Input } from "@/components/ui/input";
import { BadgePercent, DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/format";

type OrderFooterProps = {
  total: number;
  order?: Order;
  isSubmitting?: boolean;
  discount?: number;
  onDiscountChange?: (value: number) => void;
};

const OrderFooter: React.FC<OrderFooterProps> = ({ 
  total, 
  order, 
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
            <DollarSign size={18} className="text-blue-500" />
            <Input
              type="number"
              placeholder="Desconto R$"
              value={discount || ''}
              onChange={handleDiscountChange}
              className="w-24 h-8 text-sm"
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
        form="order-form"
      >
        {isSubmitting ? "Salvando..." : (order?.id ? "Atualizar Pedido" : "Salvar Pedido")}
      </Button>
    </div>
  );
};

export default OrderFooter;


import React from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { Order } from "@/types/orders";

type OrderFooterProps = {
  total: number;
  order?: Order;
  isSubmitting?: boolean;
  isReceipt?: boolean;
};

const OrderFooter: React.FC<OrderFooterProps> = ({ 
  total, 
  order, 
  isSubmitting = false,
  isReceipt = false
}) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <p className="font-medium text-gray-500">
          Total: <span className="text-lg font-bold">R$ {total.toFixed(2)}</span>
        </p>
        {order?.id && (
          <p className="text-sm text-muted-foreground">
            {isReceipt ? "Recibo" : "Pedido"} #{order.id.substring(0, 8)} - 
            {order.order_date && typeof order.order_date === 'string' 
              ? format(new Date(order.order_date), 'dd/MM/yyyy') 
              : order.order_date instanceof Date 
                ? format(order.order_date, 'dd/MM/yyyy')
                : 'Data desconhecida'}
          </p>
        )}
      </div>
      <Button 
        type="submit" 
        className={`w-full sm:w-auto ${
          isReceipt 
            ? "bg-amber-600 hover:bg-amber-700" 
            : ""
        }`} 
        disabled={isSubmitting}
        form="order-form"
        aria-disabled={isSubmitting}
      >
        {isSubmitting 
          ? "Salvando..." 
          : (order?.id 
              ? (isReceipt ? "Atualizar Recibo" : "Atualizar Pedido") 
              : (isReceipt ? "Salvar Recibo" : "Salvar Pedido")
            )
        }
      </Button>
    </div>
  );
};

export default OrderFooter;

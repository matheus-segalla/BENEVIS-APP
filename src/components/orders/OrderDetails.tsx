
import React, { useRef } from "react";
import OrderDetailsHeader from "./details/OrderDetailsHeader";
import CustomerInfoSection from "./details/CustomerInfoSection";
import OrderItemsTable from "./details/OrderItemsTable";
import OrderDetailsActions from "./details/OrderDetailsActions";
import { handlePrint } from "./details/print";
import { Badge } from "@/components/ui/badge";
import type { Order } from "@/types/orders";

type OrderDetailsProps = {
  order: Order;
  onClose: () => void;
};

const OrderDetails: React.FC<OrderDetailsProps> = ({ order, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);

  const formatSellerName = (seller: string | null | undefined) => {
    if (!seller) return "Não atribuído";
    
    // Capitalize first letter
    return seller.charAt(0).toUpperCase() + seller.slice(1);
  };

  const isReceipt = order.isReceipt || false;

  return (
    <div>
      <OrderDetailsHeader 
        orderId={order.id} 
        orderDate={order.order_date} 
        onPrint={() => handlePrint(printRef)}
        onClose={onClose}
        isReceipt={isReceipt}
      />

      <div ref={printRef} className="print-content space-y-6 py-2">
        {/* Show document type badge with clearer styling */}
        <div className="flex justify-end">
          <Badge 
            variant={isReceipt ? "outline" : "default"}
            className={isReceipt ? 
              "border-amber-500 text-amber-700 bg-amber-50" : 
              "border-blue-500 text-blue-700 bg-blue-50"}
          >
            {isReceipt ? "RECIBO" : "PEDIDO"}
          </Badge>
        </div>
        
        {/* Only show customer info if it exists */}
        {(order.customer?.name || order.customer?.phone || order.customer?.address) && (
          <CustomerInfoSection customer={order.customer} observation={order.observation} />
        )}

        {/* Show the seller if available */}
        <div className="mb-4 flex items-center">
          <span className="text-sm text-gray-500 mr-2">Vendedor:</span>
          <Badge variant={order.seller ? "outline" : "secondary"}>
            {formatSellerName(order.seller)}
          </Badge>
        </div>

        {/* Show the observation if available */}
        {order.observation && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-500 mb-1">Observações:</h4>
            <div className="bg-muted/50 p-3 rounded-lg text-sm">
              {order.observation}
            </div>
          </div>
        )}

        <OrderItemsTable items={order.items || []} />
        
        <div className="flex justify-between items-center pt-4">
          <div className="text-sm text-gray-500">
            Total de itens: {order.items?.length || 0}
          </div>
          <div className="font-medium text-lg">
            Total: R$ {Number(order.total).toFixed(2)}
          </div>
        </div>
      </div>
      
      <OrderDetailsActions 
        onPrint={() => handlePrint(printRef)} 
        onDownloadPDF={() => {}} // Implement PDF download functionality if needed
        onClose={onClose}
        isReceipt={isReceipt}
      />
    </div>
  );
};

export default OrderDetails;


import React, { useRef } from "react";
import { format } from "date-fns";
import type { Order } from "@/types/orders";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import OrderDetailsHeader from "./details/OrderDetailsHeader";
import CustomerInfoSection from "./details/CustomerInfoSection";
import OrderItemsTable from "./details/OrderItemsTable";
import OrderDetailsActions from "./details/OrderDetailsActions";
import { handlePrint, generatePDF } from "./details/print";

interface OrderDetailsProps {
  order: Order;
  onClose: () => void;
}

const OrderDetails: React.FC<OrderDetailsProps> = ({ order, onClose }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const { products } = useData();

  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : "Produto não encontrado";
  };

  const getProductUnit = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.unit : "un";
  };

  const handleDownloadPDF = () => {
    generatePDF(printRef, order.id);
  };

  const handlePrintOrder = () => {
    handlePrint(printRef);
  };

  const formattedDate = format(
    order.order_date instanceof Date ? order.order_date :
      order.order_date ? new Date(order.order_date) : new Date(),
    'dd/MM/yyyy'
  );

  // Calculate total and apply discount if present
  const subtotal = order.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!order.discount && order.discount > 0;
  const finalTotal = hasDiscount ? subtotal - order.discount : order.total;

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Conteúdo formatado para impressão */}
        <div ref={printRef} className="p-4 bg-white rounded-md shadow-sm text-black">
          <OrderDetailsHeader 
            formattedDate={formattedDate} 
            seller={order.seller}
          />
          <CustomerInfoSection 
            customer={order.customer} 
            observation={order.observation}
          />

          {/* Lista de itens */}
          <div>
            <OrderItemsTable 
              items={order.items} 
              getProductName={getProductName}
              getProductUnit={getProductUnit}
            />
          </div>

          {/* Total */}
          <div className="total text-right text-lg space-y-1 mt-4">
            {hasDiscount && (
              <>
                <div className="text-gray-500 font-normal text-sm">
                  Subtotal: {formatCurrency(subtotal)}
                </div>
                <div className="text-gray-500 font-normal text-sm">
                  Desconto: {formatCurrency(order.discount)}
                </div>
              </>
            )}
            <div className="font-bold">
              Total: {formatCurrency(finalTotal)}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Footer with subtle styling */}
      <div className="flex-shrink-0 border-t border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 p-4 shadow-inner">
        <OrderDetailsActions 
          onPrint={handlePrintOrder} 
          onDownloadPDF={handleDownloadPDF} 
          onClose={onClose}
        />
      </div>
    </div>
  );
};

export default OrderDetails;

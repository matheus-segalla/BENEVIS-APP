
import React, { useRef } from "react";
import { format } from "date-fns";
import type { Order } from "@/types/orders";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/format";
import OrderDetailsHeader from "./details/OrderDetailsHeader";
import CustomerInfoSection from "./details/CustomerInfoSection";
import OrderItemsTable from "./details/OrderItemsTable";
import OrderDetailsActions from "./details/OrderDetailsActions";
import BaseModalFooter from "@/components/shared/BaseModalFooter";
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
    <>
      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Conteúdo formatado para impressão */}
        <div ref={printRef} className="bg-white rounded-md shadow-sm text-black">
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

          {/* Financial Summary - Horizontal Layout */}
          <div className="financial-summary-compact">
            <div className="summary-item total">
              <span className="summary-label">Total:</span>
              <span className="summary-value highlight">{formatCurrency(finalTotal)}</span>
            </div>
            
            <span className="summary-separator">|</span>
            
            <div className="summary-item">
              <span className="summary-label">Pagamentos:</span>
              <span className="summary-value credit">{formatCurrency(0)}</span>
            </div>
            
            <span className="summary-separator">|</span>
            
            <div className="summary-item">
              <span className="summary-label">Restante:</span>
              <span className="summary-value">{formatCurrency(finalTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer with order theme */}
      <BaseModalFooter theme="order" className="rounded-b-lg">
        <OrderDetailsActions 
          onPrint={handlePrintOrder} 
          onDownloadPDF={handleDownloadPDF} 
          onClose={onClose}
        />
      </BaseModalFooter>
    </>
  );
};

export default OrderDetails;

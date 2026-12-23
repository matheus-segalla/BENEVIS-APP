import React, { useMemo, useRef } from "react";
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
const OrderDetails: React.FC<OrderDetailsProps> = ({
  order,
  onClose
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const { products } = useData();

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const getProductName = (productId: string) => {
    const product = productMap.get(productId);
    return product ? product.name : "Produto não encontrado";
  };
  const getProductUnit = (productId: string) => {
    const product = productMap.get(productId);
    return product ? product.unit : "un";
  };
  const handleDownloadPDF = () => {
    generatePDF(printRef, order.id);
  };
  const handlePrintOrder = () => {
    handlePrint(printRef);
  };
  const formattedDate = format(order.order_date instanceof Date ? order.order_date : order.order_date ? new Date(order.order_date) : new Date(), 'dd/MM/yyyy');

  const subtotal = order.items?.reduce((sum, item) => sum + item.subtotal, 0) || 0;
  const hasDiscount = !!order.discount && order.discount > 0;
  const finalTotal = hasDiscount ? subtotal - order.discount : order.total;

  return <>
      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain scroll-touch p-3 sm:p-4">
        {/* Conteúdo formatado para impressão */}
        <div ref={printRef} className="bg-white rounded-md shadow-sm text-black">
          <OrderDetailsHeader formattedDate={formattedDate} seller={order.seller} />
          <CustomerInfoSection customer={order.customer} observation={order.observation} />

          {/* Lista de itens */}
          <div>
            <OrderItemsTable items={order.items} getProductName={getProductName} getProductUnit={getProductUnit} />
          </div>

          {/* Resumo Financeiro */}
          <div className="mt-4 pt-3 border-t border-gray-200 px-3 pb-3 flex flex-col items-end gap-1 text-sm tabular-nums">
            {hasDiscount && (
              <>
                <div className="flex justify-between w-full max-w-xs text-gray-600">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between w-full max-w-xs text-green-700 font-medium">
                  <span>Desconto:</span>
                  <span>- {formatCurrency(order.discount || 0)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between w-full max-w-xs text-base font-bold text-gray-900 pt-1">
              <span>Total:</span>
              <span>{formatCurrency(finalTotal)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer with order theme */}
      <BaseModalFooter theme="order" className="rounded-b-lg pb-safe">
        <OrderDetailsActions onPrint={handlePrintOrder} onDownloadPDF={handleDownloadPDF} onClose={onClose} />
      </BaseModalFooter>
    </>;
};
export default OrderDetails;
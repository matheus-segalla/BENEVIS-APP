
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
import PrintOptions from "../shared/PrintOptions";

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

  return (
    <div className="space-y-6">
      {/* Opções de impressão */}
      <div className="flex justify-end">
        <PrintOptions className="ml-auto" />
      </div>
      
      {/* Conteúdo formatado para impressão */}
      <div ref={printRef} className="p-6 bg-white rounded-md shadow-sm text-black">
        <OrderDetailsHeader formattedDate={formattedDate} />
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
        <div className="total text-right text-lg font-bold mt-4">
          Total: {formatCurrency(Number(order.total))}
        </div>
      </div>

      {/* Botões de ação */}
      <OrderDetailsActions 
        onPrint={handlePrintOrder} 
        onDownloadPDF={handleDownloadPDF} 
        onClose={onClose}
      />
    </div>
  );
};

export default OrderDetails;

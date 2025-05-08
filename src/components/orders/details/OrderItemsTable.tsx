
import React from "react";
import { Order, OrderItem } from "@/types/orders";

type OrderItemsTableProps = {
  items: Order["items"];
  getProductName?: (productId: string) => string;
  getProductUnit?: (productId: string) => string;
};

const OrderItemsTable: React.FC<OrderItemsTableProps> = ({ 
  items, 
  getProductName,
  getProductUnit 
}) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };
  
  const renderProductWithObservation = (item: OrderItem) => {
    const productName = getProductName 
      ? getProductName(item.product_id) 
      : item.product_id;
      
    if (!item.observation) return productName;
    
    return (
      <div>
        {productName}
        <div className="text-sm text-gray-500 italic mt-1">
          Obs: {item.observation}
        </div>
      </div>
    );
  };
  
  return (
    <div className="my-4">
      <table className="items-table w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-4 text-left font-semibold text-black w-[10%]">Qtd.</th>
            <th className="py-2 px-4 text-left font-semibold text-black w-[10%]">Unid.</th>
            <th className="py-2 px-4 text-left font-semibold text-black w-[30%]">Produto</th>
            <th className="py-2 px-4 text-right font-semibold text-black w-[15%]">Valor Unitário</th>
            <th className="py-2 px-4 text-right font-semibold text-black w-[20%]">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items && items.map((item, idx) => (
            <tr key={idx} className="border-b">
              <td className="py-2 px-4">{item.quantity}</td>
              <td className="py-2 px-4">
                {getProductUnit ? getProductUnit(item.product_id) : "un"}
              </td>
              <td className="py-2 px-4">
                {renderProductWithObservation(item)}
              </td>
              <td className="py-2 px-4 text-right">
                {formatCurrency(item.unit_price)}
              </td>
              <td className="py-2 px-4 text-right">
                {formatCurrency(item.subtotal)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-gray-400 font-bold">
            <td className="py-2 px-4" colSpan={4}>
              Total
            </td>
            <td className="py-2 px-4 text-right">
              {formatCurrency(
                items ? items.reduce((sum, item) => sum + item.subtotal, 0) : 0
              )}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default OrderItemsTable;

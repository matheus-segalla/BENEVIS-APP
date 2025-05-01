
import React from "react";
import { Order } from "@/types/orders";

type OrderItemsTableProps = {
  items: Order["items"];
};

const OrderItemsTable: React.FC<OrderItemsTableProps> = ({ items }) => {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };
  
  return (
    <div className="my-4">
      <table className="items-table w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-2 text-left font-semibold text-black">Qtd.</th>
            <th className="py-2 px-2 text-left font-semibold text-black">Produto</th>
            <th className="py-2 px-2 text-right font-semibold text-black">Valor Unitário</th>
            <th className="py-2 px-2 text-right font-semibold text-black">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items && items.map((item, idx) => (
            <tr key={idx} className="border-b">
              <td className="py-2 px-2">{item.quantity}</td>
              <td className="py-2 px-2">{item.product_name}</td>
              <td className="py-2 px-2 text-right">
                {formatCurrency(item.unit_price)}
              </td>
              <td className="py-2 px-2 text-right">
                {formatCurrency(item.subtotal)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-gray-400 font-bold">
            <td className="py-2 px-2" colSpan={3}>
              Total
            </td>
            <td className="py-2 px-2 text-right">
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

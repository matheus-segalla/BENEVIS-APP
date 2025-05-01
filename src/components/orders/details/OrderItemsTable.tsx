
import React from "react";
import type { OrderItem } from "@/types/orders";
import { formatCurrency } from "@/lib/format";

type OrderItemsTableProps = {
  items?: OrderItem[];
  getProductName: (productId: string) => string;
};

const OrderItemsTable: React.FC<OrderItemsTableProps> = ({ items, getProductName }) => {
  if (!items || items.length === 0) {
    return <p className="text-muted-foreground">Nenhum item encontrado</p>;
  }

  return (
    <table className="w-full border text-sm">
      <thead>
        <tr className="border-b bg-gray-50">
          <th className="p-2 text-center qty-col">Quantidade</th>
          <th className="p-2 text-left">Produto</th>
          <th className="p-2 text-right">Preço Unitário</th>
          <th className="p-2 text-right">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, index) => (
          <tr key={index} className="border-b">
            <td className="p-2 text-center">{item.quantity}</td>
            <td className="p-2">{getProductName(item.product_id)}</td>

            <td className="p-2 text-right price-unit">
              <div className="money">
                <span>R$</span>
                <span>{formatCurrency(Number(item.unit_price)).replace("R$", "").trim()}</span>
              </div>
            </td>

            <td className="p-2 text-right subtotal">
              <div className="money">
                <span>R$</span>
                <span>{formatCurrency(Number(item.subtotal)).replace("R$", "").trim()}</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default OrderItemsTable;

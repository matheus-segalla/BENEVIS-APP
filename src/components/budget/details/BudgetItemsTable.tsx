
import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Budget, BudgetItem } from "@/types/budget";
import { formatCurrency } from "@/lib/format";

interface BudgetItemsTableProps {
  items?: BudgetItem[];
  getProductName: (productId: string) => string;
}

const BudgetItemsTable: React.FC<BudgetItemsTableProps> = ({ items, getProductName }) => {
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
                <span>{formatCurrency(Number(item.quantity * item.unit_price)).replace("R$", "").trim()}</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default BudgetItemsTable;

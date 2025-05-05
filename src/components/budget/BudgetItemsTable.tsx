
import React from "react";
import { formatCurrency } from "@/lib/format";
import type { BudgetItem } from "@/types/budget";

interface BudgetItemsTableProps {
  items: BudgetItem[];
  getProductName: (productId: string) => string;
  getProductUnit?: (productId: string) => string;
}

const BudgetItemsTable: React.FC<BudgetItemsTableProps> = ({ 
  items, 
  getProductName,
  getProductUnit = () => "un"
}) => {
  if (!items || items.length === 0) {
    return (
      <div className="border p-3 rounded-md">
        <p className="text-muted-foreground">Nenhum item encontrado</p>
      </div>
    );
  }

  return (
    <div className="border rounded-md overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-gray-50">
            <th className="p-2 text-center qty-col w-[15%]">Quantidade</th>
            <th className="p-2 text-center w-[10%]">Unid.</th>
            <th className="p-2 text-left w-[35%]">Produto</th>
            <th className="p-2 text-right w-[20%]">Preço Unitário</th>
            <th className="p-2 text-right w-[20%]">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <React.Fragment key={index}>
              <tr className="border-b">
                <td className="p-2 text-center">{item.quantity}</td>
                <td className="p-2 text-center">
                  {getProductUnit ? getProductUnit(item.product_id) : "un"}
                </td>
                <td className="p-2">
                  {getProductName(item.product_id)}
                  {item.observation && (
                    <div className="item-observation mt-1 text-sm text-gray-600">
                      Obs: {item.observation}
                    </div>
                  )}
                </td>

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
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BudgetItemsTable;

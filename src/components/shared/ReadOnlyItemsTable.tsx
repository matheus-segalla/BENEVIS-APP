
import React from "react";
import { formatCurrency } from "@/lib/format";
import type { SharedItemsTableProps, AnyItemType } from "@/types/shared";

const ReadOnlyItemsTable: React.FC<SharedItemsTableProps> = ({ 
  items, 
  getProductName,
  getProductUnit = () => "un",
  className
}) => {
  if (!items || items.length === 0) {
    return (
      <div className="border p-3 rounded-md">
        <p className="text-muted-foreground">Nenhum item encontrado</p>
      </div>
    );
  }

  // Helper function to safely get subtotal
  const getItemSubtotal = (item: AnyItemType): number => {
    if ('subtotal' in item && typeof item.subtotal === 'number') {
      return item.subtotal;
    }
    // For BudgetItem that might not have subtotal directly
    return item.quantity * item.unit_price;
  };

  // Calculate total
  const total = items.reduce((sum, item) => sum + getItemSubtotal(item), 0);

  return (
    <div className="my-4 overflow-x-auto scroll-touch">
      <table className={`items-table w-full min-w-[480px] border-collapse text-sm ${className || ''}`}>
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-3 sm:px-4 text-left font-semibold text-black w-[10%]">Qtd.</th>
            <th className="py-2 px-3 sm:px-4 text-left font-semibold text-black w-[10%]">Unid.</th>
            <th className="py-2 px-3 sm:px-4 text-left font-semibold text-black w-[35%]">Produto</th>
            <th className="py-2 px-3 sm:px-4 text-right font-semibold text-black w-[20%] whitespace-nowrap">Valor Unit.</th>
            <th className="py-2 px-3 sm:px-4 text-right font-semibold text-black w-[25%] whitespace-nowrap">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx} className="border-b">
              <td className="py-2 px-3 sm:px-4 tabular-nums">{item.quantity}</td>
              <td className="py-2 px-3 sm:px-4 whitespace-nowrap">
                {getProductUnit(item.product_id)}
              </td>
              <td className="py-2 px-3 sm:px-4">
                <div>
                  {getProductName(item.product_id)}
                  {item.observation && (
                    <div className="text-xs sm:text-sm text-gray-500 italic mt-1">
                      Obs: {item.observation}
                    </div>
                  )}
                </div>
              </td>
              <td className="py-2 px-3 sm:px-4 text-right tabular-nums whitespace-nowrap">
                {formatCurrency(item.unit_price)}
              </td>
              <td className="py-2 px-3 sm:px-4 text-right tabular-nums whitespace-nowrap">
                {formatCurrency(getItemSubtotal(item))}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-gray-400 font-bold">
            <td className="py-2 px-3 sm:px-4" colSpan={4}>
              Total
            </td>
            <td className="py-2 px-3 sm:px-4 text-right tabular-nums whitespace-nowrap">
              {formatCurrency(total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default ReadOnlyItemsTable;

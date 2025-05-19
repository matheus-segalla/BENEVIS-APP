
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
    <div className="my-2">
      <table className={`items-table w-full border-collapse ${className || ''}`}>
        <thead>
          <tr className="bg-gray-100">
            <th className="py-0.5 px-2 text-left font-semibold text-black text-xs w-[10%]">Qtd.</th>
            <th className="py-0.5 px-2 text-left font-semibold text-black text-xs w-[10%]">Unid.</th>
            <th className="py-0.5 px-2 text-left font-semibold text-black text-xs w-[30%]">Produto</th>
            <th className="py-0.5 px-2 text-right font-semibold text-black text-xs w-[15%]">V. Unit.</th>
            <th className="py-0.5 px-2 text-right font-semibold text-black text-xs w-[20%]">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx} className="border-b">
              <td className="py-0.5 px-2 text-xs">{item.quantity}</td>
              <td className="py-0.5 px-2 text-xs">
                {getProductUnit(item.product_id)}
              </td>
              <td className="py-0.5 px-2 text-xs">
                <div>
                  {getProductName(item.product_id)}
                  {item.observation && (
                    <div className="text-xs text-gray-500 italic">
                      Obs: {item.observation}
                    </div>
                  )}
                </div>
              </td>
              <td className="py-0.5 px-2 text-right text-xs">
                {formatCurrency(item.unit_price)}
              </td>
              <td className="py-0.5 px-2 text-right text-xs">
                {formatCurrency(getItemSubtotal(item))}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-gray-400 font-bold">
            <td className="py-0.5 px-2 text-xs" colSpan={4}>
              Total
            </td>
            <td className="py-0.5 px-2 text-right text-xs">
              {formatCurrency(total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default ReadOnlyItemsTable;

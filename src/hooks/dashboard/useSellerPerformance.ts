
import { useMemo } from "react";
import type { Sale } from "./useSalesData";

export const useSellerPerformance = (sales: Sale[]) => {
  // Prepare data for seller performance chart
  const sellerChartData = useMemo(() => {
    const sellerPerformance = sales.reduce((acc: Record<string, number>, sale) => {
      acc[sale.seller] = (acc[sale.seller] || 0) + sale.amount;
      return acc;
    }, {});

    return Object.entries(sellerPerformance).map(([seller, amount]) => ({
      seller: seller.charAt(0).toUpperCase() + seller.slice(1),
      valor: amount
    }));
  }, [sales]);

  return sellerChartData;
};


import { useMemo } from "react";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";

export const useTotalMetrics = (sales: Sale[], orders: Order[]) => {
  // Calculate total metrics
  const totals = useMemo(() => {
    // Calculate totals
    const totalSales = {
      count: sales.length,
      value: sales.reduce((sum, sale) => sum + sale.amount, 0)
    };

    // Calculate combined totals
    const totalOrders = {
      count: orders.length,
      value: orders.reduce((sum, order) => sum + order.total, 0)
    };

    // Calculate combined total (sales + orders)
    const combinedTotal = totalSales.value + totalOrders.value;

    return {
      totalSales,
      totalOrders,
      combinedTotal
    };
  }, [sales, orders]);

  return totals;
};

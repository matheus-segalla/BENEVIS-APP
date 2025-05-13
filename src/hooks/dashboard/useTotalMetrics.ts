
import { useMemo } from "react";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";

export const useTotalMetrics = (sales: Sale[], orders: Order[], receipts: Receipt[]) => {
  // Calculate total metrics
  const totals = useMemo(() => {
    // Calculate totals
    const totalSales = {
      count: sales.length,
      value: sales.reduce((sum, sale) => sum + sale.amount, 0)
    };

    // Calculate order totals
    const totalOrders = {
      count: orders.length,
      value: orders.reduce((sum, order) => sum + order.total, 0)
    };

    // Calculate receipt totals
    const totalReceipts = {
      count: receipts.length,
      value: receipts.reduce((sum, receipt) => sum + receipt.total, 0)
    };

    // Calculate combined total (sales + orders + receipts)
    const combinedTotal = totalSales.value + totalOrders.value + totalReceipts.value;

    return {
      totalSales,
      totalOrders,
      totalReceipts,
      combinedTotal
    };
  }, [sales, orders, receipts]);

  return totals;
};


import { useMemo } from "react";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";
import { sumCurrency } from "@/lib/money";

export const useTotalMetrics = (sales: Sale[], orders: Order[], receipts: Receipt[]) => {
  const totals = useMemo(() => {
    const totalSales = {
      count: sales.length,
      value: sumCurrency(sales.map((sale) => sale.amount))
    };

    const totalOrders = {
      count: orders.length,
      value: sumCurrency(orders.map((order) => order.total))
    };

    const totalReceipts = {
      count: receipts.length,
      value: sumCurrency(receipts.map((receipt) => receipt.total))
    };

    const combinedTotal = sumCurrency([
      totalSales.value,
      totalOrders.value,
      totalReceipts.value
    ]);

    return {
      totalSales,
      totalOrders,
      totalReceipts,
      combinedTotal
    };
  }, [sales, orders, receipts]);

  return totals;
};

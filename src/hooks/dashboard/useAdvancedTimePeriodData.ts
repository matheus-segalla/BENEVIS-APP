
import { useMemo } from "react";
import { 
  startOfDay, startOfWeek, startOfMonth, endOfMonth, 
  subMonths, isAfter, isSameDay, isSameMonth, isSameWeek,
  isWithinInterval, subDays, subWeeks
} from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";

export type AdvancedPeriodType = 'current' | 'last-month' | 'specific-month';

interface PeriodConfig {
  periodType: AdvancedPeriodType;
  specificMonth?: Date;
  timeframe: 'daily' | 'weekly' | 'monthly';
  showComparison?: boolean;
}

export const useAdvancedTimePeriodData = (
  sales: Sale[], 
  orders: Order[], 
  receipts: Receipt[], 
  config: PeriodConfig
) => {
  const periods = useMemo(() => {
    const now = new Date();
    const { periodType, specificMonth, timeframe, showComparison } = config;
    
    // Determinar período atual baseado na configuração
    let currentPeriodStart: Date;
    let currentPeriodEnd: Date;
    let previousPeriodStart: Date;
    let previousPeriodEnd: Date;

    if (periodType === 'specific-month' && specificMonth) {
      currentPeriodStart = startOfMonth(specificMonth);
      currentPeriodEnd = endOfMonth(specificMonth);
      const prevMonth = subMonths(specificMonth, 1);
      previousPeriodStart = startOfMonth(prevMonth);
      previousPeriodEnd = endOfMonth(prevMonth);
    } else if (periodType === 'last-month') {
      const lastMonth = subMonths(now, 1);
      currentPeriodStart = startOfMonth(lastMonth);
      currentPeriodEnd = endOfMonth(lastMonth);
      const prevMonth = subMonths(lastMonth, 1);
      previousPeriodStart = startOfMonth(prevMonth);
      previousPeriodEnd = endOfMonth(prevMonth);
    } else {
      // current period
      switch (timeframe) {
        case 'daily':
          currentPeriodStart = startOfDay(now);
          currentPeriodEnd = now;
          previousPeriodStart = startOfDay(subDays(now, 1));
          previousPeriodEnd = subDays(now, 1);
          break;
        case 'weekly':
          currentPeriodStart = startOfWeek(now, { locale: ptBR });
          currentPeriodEnd = now;
          previousPeriodStart = startOfWeek(subWeeks(now, 1), { locale: ptBR });
          previousPeriodEnd = subWeeks(now, 1);
          break;
        case 'monthly':
        default:
          currentPeriodStart = startOfMonth(now);
          currentPeriodEnd = now;
          const prevMonth = subMonths(now, 1);
          previousPeriodStart = startOfMonth(prevMonth);
          previousPeriodEnd = endOfMonth(prevMonth);
          break;
      }
    }

    // Filtrar dados do período atual
    const currentSales = sales.filter(sale => {
      const saleDate = new Date(sale.created_at);
      return isWithinInterval(saleDate, { start: currentPeriodStart, end: currentPeriodEnd });
    });

    const currentOrders = orders.filter(order => {
      const orderDate = new Date(order.order_date);
      return isWithinInterval(orderDate, { start: currentPeriodStart, end: currentPeriodEnd });
    });

    const currentReceipts = receipts.filter(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      return isWithinInterval(receiptDate, { start: currentPeriodStart, end: currentPeriodEnd });
    });

    // Filtrar dados do período anterior (para comparação)
    const previousSales = showComparison ? sales.filter(sale => {
      const saleDate = new Date(sale.created_at);
      return isWithinInterval(saleDate, { start: previousPeriodStart, end: previousPeriodEnd });
    }) : [];

    const previousOrders = showComparison ? orders.filter(order => {
      const orderDate = new Date(order.order_date);
      return isWithinInterval(orderDate, { start: previousPeriodStart, end: previousPeriodEnd });
    }) : [];

    const previousReceipts = showComparison ? receipts.filter(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      return isWithinInterval(receiptDate, { start: previousPeriodStart, end: previousPeriodEnd });
    }) : [];

    // Calcular métricas do período atual
    const currentMetrics = {
      sales: {
        count: currentSales.length,
        value: currentSales.reduce((sum, sale) => sum + sale.amount, 0)
      },
      orders: {
        count: currentOrders.length,
        value: currentOrders.reduce((sum, order) => sum + order.total, 0)
      },
      receipts: {
        count: currentReceipts.length,
        value: currentReceipts.reduce((sum, receipt) => sum + receipt.total, 0)
      }
    };

    // Calcular métricas do período anterior
    const previousMetrics = showComparison ? {
      sales: {
        count: previousSales.length,
        value: previousSales.reduce((sum, sale) => sum + sale.amount, 0)
      },
      orders: {
        count: previousOrders.length,
        value: previousOrders.reduce((sum, order) => sum + order.total, 0)
      },
      receipts: {
        count: previousReceipts.length,
        value: previousReceipts.reduce((sum, receipt) => sum + receipt.total, 0)
      }
    } : null;

    // Calcular variações percentuais
    const calculateVariation = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const variations = showComparison && previousMetrics ? {
      sales: {
        value: calculateVariation(currentMetrics.sales.value, previousMetrics.sales.value),
        count: calculateVariation(currentMetrics.sales.count, previousMetrics.sales.count)
      },
      orders: {
        value: calculateVariation(currentMetrics.orders.value, previousMetrics.orders.value),
        count: calculateVariation(currentMetrics.orders.count, previousMetrics.orders.count)
      },
      receipts: {
        value: calculateVariation(currentMetrics.receipts.value, previousMetrics.receipts.value),
        count: calculateVariation(currentMetrics.receipts.count, previousMetrics.receipts.count)
      }
    } : null;

    const combinedCurrent = currentMetrics.sales.value + currentMetrics.orders.value + currentMetrics.receipts.value;
    const combinedPrevious = previousMetrics ? 
      previousMetrics.sales.value + previousMetrics.orders.value + previousMetrics.receipts.value : 0;

    return {
      currentMetrics,
      previousMetrics,
      variations,
      combinedCurrent,
      combinedPrevious,
      combinedVariation: showComparison ? calculateVariation(combinedCurrent, combinedPrevious) : 0,
      currentPeriodStart,
      currentPeriodEnd,
      previousPeriodStart,
      previousPeriodEnd,
      filteredSales: currentSales,
      filteredOrders: currentOrders,
      filteredReceipts: currentReceipts
    };
  }, [sales, orders, receipts, config]);

  return periods;
};

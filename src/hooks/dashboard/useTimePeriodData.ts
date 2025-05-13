
import { useMemo } from "react";
import { startOfDay, startOfWeek, startOfMonth, isAfter, isSameDay, isSameMonth, isSameWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";

export const useTimePeriodData = (sales: Sale[], orders: Order[], receipts: Receipt[], specificDate?: Date) => {
  // Time period calculations
  const periods = useMemo(() => {
    // Usar o fuso horário do Brasil (UTC-3)
    const now = specificDate || new Date();
    // Início do dia atual (00:00:00) no fuso horário local
    const dayStart = startOfDay(now);
    // Início da semana (domingo) no fuso horário local
    const weekStart = startOfWeek(now, { locale: ptBR });
    // Início do mês no fuso horário local
    const monthStart = startOfMonth(now);

    // Filter sales by time periods using date comparison
    const dailySales = sales.filter(sale => {
      const saleDate = new Date(sale.created_at);
      // Se data específica, filtrar por essa data
      if (specificDate) {
        return isSameDay(saleDate, specificDate);
      }
      // Verificar se a venda é do dia atual (mesma data)
      return isSameDay(saleDate, now);
    });
    
    const weeklySales = sales.filter(sale => {
      const saleDate = new Date(sale.created_at);
      // Se data específica, filtrar por essa semana
      if (specificDate) {
        return isSameWeek(saleDate, specificDate, { locale: ptBR });
      }
      // Verificar se a venda é posterior ao início da semana atual
      return isAfter(saleDate, weekStart) || isSameDay(saleDate, weekStart);
    });
    
    const monthlySales = sales.filter(sale => {
      const saleDate = new Date(sale.created_at);
      // Se data específica, filtrar por esse mês
      if (specificDate) {
        return isSameMonth(saleDate, specificDate);
      }
      // Verificar se a venda é posterior ao início do mês atual
      return isAfter(saleDate, monthStart) || isSameDay(saleDate, monthStart);
    });

    // Calculate sales metrics
    const dailySalesMetrics = {
      count: dailySales.length,
      value: dailySales.reduce((sum, sale) => sum + sale.amount, 0)
    };

    const weeklySalesMetrics = {
      count: weeklySales.length,
      value: weeklySales.reduce((sum, sale) => sum + sale.amount, 0)
    };

    const monthlySalesMetrics = {
      count: monthlySales.length,
      value: monthlySales.reduce((sum, sale) => sum + sale.amount, 0)
    };

    // Calculate totals for orders based on date periods
    const dailyOrders = orders.filter(order => {
      const orderDate = new Date(order.order_date);
      // Se data específica, filtrar por essa data
      if (specificDate) {
        return isSameDay(orderDate, specificDate);
      }
      // Verificar se o pedido é do dia atual (mesma data)
      return isSameDay(orderDate, now);
    });
    
    const weeklyOrders = orders.filter(order => {
      const orderDate = new Date(order.order_date);
      // Se data específica, filtrar por essa semana
      if (specificDate) {
        return isSameWeek(orderDate, specificDate, { locale: ptBR });
      }
      // Verificar se o pedido é posterior ao início da semana atual
      return isAfter(orderDate, weekStart) || isSameDay(orderDate, weekStart);
    });
    
    const monthlyOrders = orders.filter(order => {
      const orderDate = new Date(order.order_date);
      // Se data específica, filtrar por esse mês
      if (specificDate) {
        return isSameMonth(orderDate, specificDate);
      }
      // Verificar se o pedido é posterior ao início do mês atual
      return isAfter(orderDate, monthStart) || isSameDay(orderDate, monthStart);
    });

    const dailyOrderMetrics = {
      count: dailyOrders.length,
      value: dailyOrders.reduce((sum, order) => sum + order.total, 0)
    };

    const weeklyOrderMetrics = {
      count: weeklyOrders.length,
      value: weeklyOrders.reduce((sum, order) => sum + order.total, 0)
    };

    const monthlyOrderMetrics = {
      count: monthlyOrders.length,
      value: monthlyOrders.reduce((sum, order) => sum + order.total, 0)
    };

    // Calculate totals for receipts based on date periods
    const dailyReceipts = receipts.filter(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      // Se data específica, filtrar por essa data
      if (specificDate) {
        return isSameDay(receiptDate, specificDate);
      }
      // Verificar se o recibo é do dia atual (mesma data)
      return isSameDay(receiptDate, now);
    });
    
    const weeklyReceipts = receipts.filter(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      // Se data específica, filtrar por essa semana
      if (specificDate) {
        return isSameWeek(receiptDate, specificDate, { locale: ptBR });
      }
      // Verificar se o recibo é posterior ao início da semana atual
      return isAfter(receiptDate, weekStart) || isSameDay(receiptDate, weekStart);
    });
    
    const monthlyReceipts = receipts.filter(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      // Se data específica, filtrar por esse mês
      if (specificDate) {
        return isSameMonth(receiptDate, specificDate);
      }
      // Verificar se o recibo é posterior ao início do mês atual
      return isAfter(receiptDate, monthStart) || isSameDay(receiptDate, monthStart);
    });

    const dailyReceiptMetrics = {
      count: dailyReceipts.length,
      value: dailyReceipts.reduce((sum, receipt) => sum + receipt.total, 0)
    };

    const weeklyReceiptMetrics = {
      count: weeklyReceipts.length,
      value: weeklyReceipts.reduce((sum, receipt) => sum + receipt.total, 0)
    };

    const monthlyReceiptMetrics = {
      count: monthlyReceipts.length,
      value: monthlyReceipts.reduce((sum, receipt) => sum + receipt.total, 0)
    };

    return {
      dailySalesMetrics,
      weeklySalesMetrics,
      monthlySalesMetrics,
      dailyOrderMetrics,
      weeklyOrderMetrics,
      monthlyOrderMetrics,
      dailyReceiptMetrics,
      weeklyReceiptMetrics,
      monthlyReceiptMetrics,
      now
    };
  }, [sales, orders, receipts, specificDate]);

  return periods;
};

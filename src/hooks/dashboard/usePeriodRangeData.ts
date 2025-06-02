
import { useMemo } from "react";
import { isAfter, isBefore, isSameDay, isSameMonth, startOfDay, endOfDay, startOfMonth, endOfMonth } from "date-fns";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";

export interface PeriodRangeConfig {
  mode: 'current' | 'custom' | 'monthly';
  startDate?: Date;
  endDate?: Date;
  selectedMonth?: Date;
}

export const usePeriodRangeData = (
  sales: Sale[], 
  orders: Order[], 
  receipts: Receipt[], 
  periodConfig: PeriodRangeConfig,
  specificDate?: Date
) => {
  const filteredData = useMemo(() => {
    // Se for período atual, usar a lógica existente com specificDate
    if (periodConfig.mode === 'current') {
      if (specificDate) {
        const dayStart = startOfDay(specificDate);
        const dayEnd = endOfDay(specificDate);
        
        return {
          sales: sales.filter(sale => {
            const saleDate = new Date(sale.created_at);
            return isSameDay(saleDate, specificDate);
          }),
          orders: orders.filter(order => {
            const orderDate = new Date(order.order_date);
            return isSameDay(orderDate, specificDate);
          }),
          receipts: receipts.filter(receipt => {
            const receiptDate = new Date(receipt.receipt_date);
            return isSameDay(receiptDate, specificDate);
          })
        };
      }
      
      // Sem data específica, retornar todos os dados para uso com timeframe
      return { sales, orders, receipts };
    }

    // Para período personalizado, filtrar por range de datas
    if (periodConfig.mode === 'custom' && periodConfig.startDate && periodConfig.endDate) {
      const start = startOfDay(periodConfig.startDate);
      const end = endOfDay(periodConfig.endDate);

      // Validar se as datas são válidas
      if (start > end) {
        return { sales: [], orders: [], receipts: [] };
      }

      return {
        sales: sales.filter(sale => {
          const saleDate = new Date(sale.created_at);
          return (isAfter(saleDate, start) || isSameDay(saleDate, start)) && 
                 (isBefore(saleDate, end) || isSameDay(saleDate, end));
        }),
        orders: orders.filter(order => {
          const orderDate = new Date(order.order_date);
          return (isAfter(orderDate, start) || isSameDay(orderDate, start)) && 
                 (isBefore(orderDate, end) || isSameDay(orderDate, end));
        }),
        receipts: receipts.filter(receipt => {
          const receiptDate = new Date(receipt.receipt_date);
          return (isAfter(receiptDate, start) || isSameDay(receiptDate, start)) && 
                 (isBefore(receiptDate, end) || isSameDay(receiptDate, end));
        })
      };
    }

    // Para modo mensal
    if (periodConfig.mode === 'monthly') {
      // Se um mês específico foi selecionado, filtrar por ele
      if (periodConfig.selectedMonth) {
        return {
          sales: sales.filter(sale => {
            const saleDate = new Date(sale.created_at);
            return isSameMonth(saleDate, periodConfig.selectedMonth!);
          }),
          orders: orders.filter(order => {
            const orderDate = new Date(order.order_date);
            return isSameMonth(orderDate, periodConfig.selectedMonth!);
          }),
          receipts: receipts.filter(receipt => {
            const receiptDate = new Date(receipt.receipt_date);
            return isSameMonth(receiptDate, periodConfig.selectedMonth!);
          })
        };
      }
      
      // Se nenhum mês específico, retornar todos os dados para visualização mensal geral
      return { sales, orders, receipts };
    }

    // Fallback: retornar dados vazios se configuração inválida
    return { sales: [], orders: [], receipts: [] };
  }, [sales, orders, receipts, periodConfig, specificDate]);

  // Calcular métricas para o período filtrado
  const metrics = useMemo(() => {
    const { sales: filteredSales, orders: filteredOrders, receipts: filteredReceipts } = filteredData;

    return {
      sales: {
        count: filteredSales.length,
        value: filteredSales.reduce((sum, sale) => sum + sale.amount, 0)
      },
      orders: {
        count: filteredOrders.length,
        value: filteredOrders.reduce((sum, order) => sum + order.total, 0)
      },
      receipts: {
        count: filteredReceipts.length,
        value: filteredReceipts.reduce((sum, receipt) => sum + receipt.total, 0)
      }
    };
  }, [filteredData]);

  return {
    filteredData,
    metrics,
    isCustomPeriod: periodConfig.mode === 'custom',
    isMonthlyPeriod: periodConfig.mode === 'monthly',
    hasValidRange: periodConfig.mode === 'current' || 
                  (periodConfig.mode === 'custom' && periodConfig.startDate && periodConfig.endDate && 
                   periodConfig.startDate <= periodConfig.endDate) ||
                  (periodConfig.mode === 'monthly')
  };
};

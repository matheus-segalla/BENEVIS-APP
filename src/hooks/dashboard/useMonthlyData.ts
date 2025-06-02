
import { useMemo } from "react";
import { format, startOfMonth, endOfMonth, isSameMonth, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";

interface MonthlyMetrics {
  month: string;
  salesValue: number;
  ordersValue: number;
  receiptsValue: number;
  total: number;
  salesCount: number;
  ordersCount: number;
  receiptsCount: number;
}

interface SellerMonthlyMetrics {
  seller: string;
  month: string;
  salesValue: number;
  ordersValue: number;
  receiptsValue: number;
  total: number;
}

export const useMonthlyData = (
  sales: Sale[], 
  orders: Order[], 
  receipts: Receipt[],
  selectedMonth?: Date
) => {
  // Calcular dados mensais agregados
  const monthlyMetrics = useMemo(() => {
    const monthsMap = new Map<string, MonthlyMetrics>();
    
    // Processar vendas
    sales.forEach(sale => {
      const saleDate = new Date(sale.created_at);
      
      // Se um mês específico foi selecionado, filtrar por ele
      if (selectedMonth && !isSameMonth(saleDate, selectedMonth)) {
        return;
      }
      
      const monthKey = format(saleDate, 'yyyy-MM', { locale: ptBR });
      const monthLabel = format(saleDate, 'MMMM yyyy', { locale: ptBR });
      
      const existing = monthsMap.get(monthKey) || {
        month: monthLabel,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0,
        salesCount: 0,
        ordersCount: 0,
        receiptsCount: 0
      };
      
      existing.salesValue += sale.amount;
      existing.total += sale.amount;
      existing.salesCount += 1;
      monthsMap.set(monthKey, existing);
    });
    
    // Processar pedidos
    orders.forEach(order => {
      const orderDate = new Date(order.order_date);
      
      if (selectedMonth && !isSameMonth(orderDate, selectedMonth)) {
        return;
      }
      
      const monthKey = format(orderDate, 'yyyy-MM', { locale: ptBR });
      const monthLabel = format(orderDate, 'MMMM yyyy', { locale: ptBR });
      
      const existing = monthsMap.get(monthKey) || {
        month: monthLabel,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0,
        salesCount: 0,
        ordersCount: 0,
        receiptsCount: 0
      };
      
      existing.ordersValue += order.total;
      existing.total += order.total;
      existing.ordersCount += 1;
      monthsMap.set(monthKey, existing);
    });
    
    // Processar recibos
    receipts.forEach(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      
      if (selectedMonth && !isSameMonth(receiptDate, selectedMonth)) {
        return;
      }
      
      const monthKey = format(receiptDate, 'yyyy-MM', { locale: ptBR });
      const monthLabel = format(receiptDate, 'MMMM yyyy', { locale: ptBR });
      
      const existing = monthsMap.get(monthKey) || {
        month: monthLabel,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0,
        salesCount: 0,
        ordersCount: 0,
        receiptsCount: 0
      };
      
      existing.receiptsValue += receipt.total;
      existing.total += receipt.total;
      existing.receiptsCount += 1;
      monthsMap.set(monthKey, existing);
    });
    
    // Converter para array e ordenar por data
    return Array.from(monthsMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([_, data]) => data);
  }, [sales, orders, receipts, selectedMonth]);
  
  // Calcular dados mensais por vendedor
  const sellerMonthlyMetrics = useMemo(() => {
    const sellerMonthsMap = new Map<string, SellerMonthlyMetrics>();
    
    // Processar vendas por vendedor
    sales.forEach(sale => {
      const saleDate = new Date(sale.created_at);
      
      if (selectedMonth && !isSameMonth(saleDate, selectedMonth)) {
        return;
      }
      
      const monthKey = format(saleDate, 'yyyy-MM', { locale: ptBR });
      const monthLabel = format(saleDate, 'MMMM yyyy', { locale: ptBR });
      const key = `${sale.seller}-${monthKey}`;
      
      const existing = sellerMonthsMap.get(key) || {
        seller: sale.seller,
        month: monthLabel,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existing.salesValue += sale.amount;
      existing.total += sale.amount;
      sellerMonthsMap.set(key, existing);
    });
    
    // Processar pedidos por vendedor
    orders.forEach(order => {
      const orderDate = new Date(order.order_date);
      
      if (selectedMonth && !isSameMonth(orderDate, selectedMonth)) {
        return;
      }
      
      const seller = (order as any).seller || "Não informado";
      const monthKey = format(orderDate, 'yyyy-MM', { locale: ptBR });
      const monthLabel = format(orderDate, 'MMMM yyyy', { locale: ptBR });
      const key = `${seller}-${monthKey}`;
      
      const existing = sellerMonthsMap.get(key) || {
        seller,
        month: monthLabel,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existing.ordersValue += order.total;
      existing.total += order.total;
      sellerMonthsMap.set(key, existing);
    });
    
    // Processar recibos por vendedor
    receipts.forEach(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      
      if (selectedMonth && !isSameMonth(receiptDate, selectedMonth)) {
        return;
      }
      
      const seller = receipt.seller || "Não informado";
      const monthKey = format(receiptDate, 'yyyy-MM', { locale: ptBR });
      const monthLabel = format(receiptDate, 'MMMM yyyy', { locale: ptBR });
      const key = `${seller}-${monthKey}`;
      
      const existing = sellerMonthsMap.get(key) || {
        seller,
        month: monthLabel,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existing.receiptsValue += receipt.total;
      existing.total += receipt.total;
      sellerMonthsMap.set(key, existing);
    });
    
    return Array.from(sellerMonthsMap.values())
      .sort((a, b) => {
        // Primeiro ordenar por mês, depois por vendedor
        const monthComparison = a.month.localeCompare(b.month);
        if (monthComparison !== 0) return monthComparison;
        return a.seller.localeCompare(b.seller);
      });
  }, [sales, orders, receipts, selectedMonth]);
  
  return {
    monthlyMetrics,
    sellerMonthlyMetrics,
    hasData: monthlyMetrics.length > 0 || sellerMonthlyMetrics.length > 0
  };
};

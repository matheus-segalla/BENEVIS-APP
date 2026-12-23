
import { useMemo } from "react";
import { format, isSameMonth, isSameYear } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";
import { roundCurrency } from "@/lib/money";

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

interface SellerMetrics {
  seller: string;
  salesValue: number;
  ordersValue: number;
  receiptsValue: number;
  total: number;
}

export const useMonthlyData = (
  sales: Sale[], 
  orders: Order[], 
  receipts: Receipt[],
  selectedMonth?: Date,
  selectedYear?: number
) => {
  // Calcular dados por vendedor para o mês/ano selecionado ou totais históricos
  const sellerMetrics = useMemo(() => {
    const sellersMap = new Map<string, SellerMetrics>();
    
    // Processar vendas
    sales.forEach(sale => {
      const saleDate = new Date(sale.created_at);
      
      // Se um mês específico foi selecionado, filtrar por ele
      if (selectedMonth && !isSameMonth(saleDate, selectedMonth)) {
        return;
      }
      
      // Se apenas um ano foi selecionado (sem mês específico), filtrar por ano
      if (!selectedMonth && selectedYear && !isSameYear(saleDate, new Date(selectedYear, 0))) {
        return;
      }
      
      const seller = sale.seller;
      const existing = sellersMap.get(seller) || {
        seller,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existing.salesValue = roundCurrency(existing.salesValue + sale.amount);
      existing.total = roundCurrency(existing.total + sale.amount);
      sellersMap.set(seller, existing);
    });
    
    // Processar pedidos
    orders.forEach(order => {
      const orderDate = new Date(order.order_date);
      
      if (selectedMonth && !isSameMonth(orderDate, selectedMonth)) {
        return;
      }
      
      if (!selectedMonth && selectedYear && !isSameYear(orderDate, new Date(selectedYear, 0))) {
        return;
      }
      
      const seller = (order as any).seller || "Não informado";
      const existing = sellersMap.get(seller) || {
        seller,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existing.ordersValue = roundCurrency(existing.ordersValue + order.total);
      existing.total = roundCurrency(existing.total + order.total);
      sellersMap.set(seller, existing);
    });
    
    // Processar recibos
    receipts.forEach(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      
      if (selectedMonth && !isSameMonth(receiptDate, selectedMonth)) {
        return;
      }
      
      if (!selectedMonth && selectedYear && !isSameYear(receiptDate, new Date(selectedYear, 0))) {
        return;
      }
      
      const seller = receipt.seller || "Não informado";
      const existing = sellersMap.get(seller) || {
        seller,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existing.receiptsValue = roundCurrency(existing.receiptsValue + receipt.total);
      existing.total = roundCurrency(existing.total + receipt.total);
      sellersMap.set(seller, existing);
    });
    
    // Converter para array e ordenar por total
    return Array.from(sellersMap.values())
      .sort((a, b) => b.total - a.total);
  }, [sales, orders, receipts, selectedMonth, selectedYear]);
  
  // Calcular dados mensais agregados (para outras visualizações se necessário)
  const monthlyMetrics = useMemo(() => {
    const monthsMap = new Map<string, MonthlyMetrics>();
    
    // Processar vendas
    sales.forEach(sale => {
      const saleDate = new Date(sale.created_at);
      
      if (selectedMonth && !isSameMonth(saleDate, selectedMonth)) {
        return;
      }
      
      if (!selectedMonth && selectedYear && !isSameYear(saleDate, new Date(selectedYear, 0))) {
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
      
      existing.salesValue = roundCurrency(existing.salesValue + sale.amount);
      existing.total = roundCurrency(existing.total + sale.amount);
      existing.salesCount += 1;
      monthsMap.set(monthKey, existing);
    });
    
    // Processar pedidos
    orders.forEach(order => {
      const orderDate = new Date(order.order_date);
      
      if (selectedMonth && !isSameMonth(orderDate, selectedMonth)) {
        return;
      }
      
      if (!selectedMonth && selectedYear && !isSameYear(orderDate, new Date(selectedYear, 0))) {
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
      
      existing.ordersValue = roundCurrency(existing.ordersValue + order.total);
      existing.total = roundCurrency(existing.total + order.total);
      existing.ordersCount += 1;
      monthsMap.set(monthKey, existing);
    });
    
    // Processar recibos
    receipts.forEach(receipt => {
      const receiptDate = new Date(receipt.receipt_date);
      
      if (selectedMonth && !isSameMonth(receiptDate, selectedMonth)) {
        return;
      }
      
      if (!selectedMonth && selectedYear && !isSameYear(receiptDate, new Date(selectedYear, 0))) {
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
      
      existing.receiptsValue = roundCurrency(existing.receiptsValue + receipt.total);
      existing.total = roundCurrency(existing.total + receipt.total);
      existing.receiptsCount += 1;
      monthsMap.set(monthKey, existing);
    });
    
    return Array.from(monthsMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([_, data]) => data);
  }, [sales, orders, receipts, selectedMonth, selectedYear]);
  
  return {
    sellerMetrics,
    monthlyMetrics,
    hasData: sellerMetrics.length > 0
  };
};
